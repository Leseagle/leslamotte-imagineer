import crypto from "crypto";
import Stripe from "stripe";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  musicAlbums,
  musicTracks,
  musicOrders,
  type MusicAlbum,
  type MusicTrack,
  type MusicOrder,
} from "../drizzle/schema";
import { getDb } from "./db";
import { ensureDatabaseTables } from "./dbInit";
import { SEED_MUSIC_ALBUMS, LES_STRIPE_ACCOUNT_EMAIL } from "./musicCatalogSeed";

export type StripeMode = "demo" | "test" | "live";

export interface CatalogTrack extends MusicTrack {
  hasAudioFile: boolean;
}

export interface CatalogAlbum extends MusicAlbum {
  tracks: CatalogTrack[];
}

export interface OrderSummaryItem {
  name: string;
  quantity: number;
  amountTotal: number;
  currency: string;
  itemType: "album" | "track" | "shop";
  albumId?: number | null;
  trackId?: number | null;
}

export interface OrderDownloadTrack {
  trackId: number;
  title: string;
  albumTitle: string | null;
  trackNumber: number;
  duration: string | null;
  hasAudioFile: boolean;
  fileName: string | null;
  downloadUrl: string;
}

export function getStripeSecretKey(): string {
  const liveKey = (process.env.STRIPE_LIVE_SECRET_KEY ?? "").trim();
  if (liveKey) return liveKey;
  return (process.env.STRIPE_SECRET_KEY ?? "").trim();
}

export function getStripePublishableKey(): string {
  const livePub = (process.env.VITE_STRIPE_LIVE_PUBLISHABLE_KEY ?? "").trim();
  if (livePub) return livePub;
  return (process.env.VITE_STRIPE_PUBLISHABLE_KEY ?? "").trim();
}

export function getStripeMode(): StripeMode {
  const key = getStripeSecretKey();
  if (key.startsWith("sk_live_")) return "live";
  if (key.startsWith("sk_test_")) return "test";
  return "demo";
}

export function getStripeClient(): Stripe | null {
  const key = getStripeSecretKey();
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    if (!key.startsWith("sk_live_")) {
      if (key.startsWith("sk_test_")) {
        console.warn(
          "[Stripe] Refusing sk_test_ key in production. Configure STRIPE_SECRET_KEY (sk_live_...) for live checkout."
        );
      }
      return null;
    }
    return new Stripe(key, { apiVersion: "2026-02-25.clover" });
  }
  if (!key.startsWith("sk_test_") && !key.startsWith("sk_live_")) {
    return null;
  }
  return new Stripe(key, { apiVersion: "2026-02-25.clover" });
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100) || `item-${Date.now()}`
  );
}

// ── In-memory fallback store (used only when DATABASE_URL is not configured) ──
let memInitialized = false;
let memNextAlbumId = 1;
let memNextTrackId = 1;
let memNextOrderId = 1;
const memAlbums: MusicAlbum[] = [];
const memTracks: MusicTrack[] = [];
const memOrders: MusicOrder[] = [];

function ensureMemSeed() {
  if (memInitialized) return;
  memInitialized = true;
  const now = new Date();
  for (const seedAlbum of SEED_MUSIC_ALBUMS) {
    const albumId = memNextAlbumId++;
    memAlbums.push({
      id: albumId,
      slug: seedAlbum.slug,
      title: seedAlbum.title,
      subtitle: null,
      year: seedAlbum.year,
      description: seedAlbum.description,
      badge: seedAlbum.badge,
      badgeColor: seedAlbum.badgeColor,
      editionType: seedAlbum.editionType,
      priceInCents: null, // Intentionally left unset until Les sets prices
      coverImageUrl: null,
      coverImageKey: null,
      zipFileKey: null,
      stripeProductId: null,
      stripePriceId: null,
      published: true,
      sortOrder: seedAlbum.sortOrder,
      createdAt: now,
      updatedAt: now,
    });
    for (const seedTrack of seedAlbum.tracks) {
      memTracks.push({
        id: memNextTrackId++,
        albumId,
        slug: seedTrack.slug,
        title: seedTrack.title,
        trackNumber: seedTrack.trackNumber,
        duration: seedTrack.duration ?? null,
        description: null,
        priceInCents: null, // Intentionally left unset until Les sets prices
        audioFileKey: null,
        audioFileName: null,
        audioMimeType: null,
        previewFileKey: null,
        previewUrl: null,
        stripeProductId: null,
        stripePriceId: null,
        isSingle: true,
        published: true,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
}

async function getReadyDb() {
  const db = await getDb();
  if (db) {
    await ensureDatabaseTables();
  }
  return db;
}

function toCatalogTrack(t: MusicTrack): CatalogTrack {
  return {
    ...t,
    // Never expose internal private storage key directly to public catalog callers
    audioFileKey: null,
    hasAudioFile: Boolean(t.audioFileKey),
  };
}

// ── Catalog Queries ──────────────────────────────────────────────────────────

export async function listMusicCatalog(options: { includeUnpublished?: boolean } = {}) {
  const { includeUnpublished = false } = options;
  const db = await getReadyDb();
  let albumsList: MusicAlbum[];
  let tracksList: MusicTrack[];
  let dbConnected = false;

  if (db) {
    try {
      albumsList = await db
        .select()
        .from(musicAlbums)
        .orderBy(asc(musicAlbums.sortOrder), asc(musicAlbums.id));
      tracksList = await db
        .select()
        .from(musicTracks)
        .orderBy(asc(musicTracks.trackNumber), asc(musicTracks.id));
      dbConnected = true;
    } catch (err) {
      console.warn("[MusicStore] DB read failed, using fallback catalog:", err);
      ensureMemSeed();
      albumsList = [...memAlbums];
      tracksList = [...memTracks];
    }
  } else {
    ensureMemSeed();
    albumsList = [...memAlbums];
    tracksList = [...memTracks];
  }

  const visibleAlbums = includeUnpublished
    ? albumsList
    : albumsList.filter((a) => a.published);
  const visibleTracks = includeUnpublished
    ? tracksList
    : tracksList.filter((t) => t.published);

  const tracksByAlbum = new Map<number, CatalogTrack[]>();
  const standaloneSingles: CatalogTrack[] = [];

  for (const track of visibleTracks) {
    const safeTrack = toCatalogTrack(track);
    if (track.albumId != null) {
      const list = tracksByAlbum.get(track.albumId) ?? [];
      list.push(safeTrack);
      tracksByAlbum.set(track.albumId, list);
    } else {
      standaloneSingles.push(safeTrack);
    }
  }

  const albums: CatalogAlbum[] = visibleAlbums.map((album) => ({
    ...album,
    tracks: tracksByAlbum.get(album.id) ?? [],
  }));

  return {
    albums,
    standaloneSingles,
    stripeMode: getStripeMode(),
    stripeAccountEmail: LES_STRIPE_ACCOUNT_EMAIL,
    dbConnected,
    stats: {
      totalAlbums: albumsList.length,
      totalTracks: tracksList.length,
      recommendedSongCapacity: "Unlimited (40+ songs ready)",
      pricedAlbums: albumsList.filter((a) => a.priceInCents != null && a.priceInCents > 0).length,
      pricedTracks: tracksList.filter((t) => t.priceInCents != null && t.priceInCents > 0).length,
      uploadedAudioTracks: tracksList.filter((t) => Boolean(t.audioFileKey)).length,
    },
  };
}

// ── Admin Album CRUD ─────────────────────────────────────────────────────────

export async function createMusicAlbum(input: {
  title: string;
  subtitle?: string | null;
  year?: string | null;
  description?: string | null;
  badge?: string | null;
  badgeColor?: string | null;
  editionType?: string;
  priceInCents?: number | null;
  coverImageUrl?: string | null;
  coverImageKey?: string | null;
  published?: boolean;
  sortOrder?: number;
}) {
  const slug = `${slugify(input.title)}-${Date.now().toString(36).slice(-4)}`;
  const db = await getReadyDb();
  if (db) {
    const [res] = await db.insert(musicAlbums).values({
      slug,
      title: input.title.trim(),
      subtitle: input.subtitle?.trim() || null,
      year: input.year?.trim() || "2026",
      description: input.description?.trim() || null,
      badge: input.badge?.trim() || null,
      badgeColor: input.badgeColor || "gold",
      editionType: input.editionType || "original",
      priceInCents: input.priceInCents ?? null,
      coverImageUrl: input.coverImageUrl || null,
      coverImageKey: input.coverImageKey || null,
      published: input.published ?? true,
      sortOrder: input.sortOrder ?? 0,
    });
    const insertedId = (res as any).insertId as number;
    const rows = await db.select().from(musicAlbums).where(eq(musicAlbums.id, insertedId)).limit(1);
    return rows[0];
  }
  ensureMemSeed();
  const now = new Date();
  const album: MusicAlbum = {
    id: memNextAlbumId++,
    slug,
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || null,
    year: input.year?.trim() || "2026",
    description: input.description?.trim() || null,
    badge: input.badge?.trim() || null,
    badgeColor: input.badgeColor || "gold",
    editionType: input.editionType || "original",
    priceInCents: input.priceInCents ?? null,
    coverImageUrl: input.coverImageUrl || null,
    coverImageKey: input.coverImageKey || null,
    zipFileKey: null,
    stripeProductId: null,
    stripePriceId: null,
    published: input.published ?? true,
    sortOrder: input.sortOrder ?? memAlbums.length + 1,
    createdAt: now,
    updatedAt: now,
  };
  memAlbums.push(album);
  return album;
}

export async function updateMusicAlbum(
  id: number,
  data: Partial<{
    title: string;
    subtitle: string | null;
    year: string | null;
    description: string | null;
    badge: string | null;
    badgeColor: string | null;
    editionType: string;
    priceInCents: number | null;
    coverImageUrl: string | null;
    coverImageKey: string | null;
    published: boolean;
    sortOrder: number;
  }>
) {
  const db = await getReadyDb();
  if (db) {
    await db
      .update(musicAlbums)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(musicAlbums.id, id));
    const rows = await db.select().from(musicAlbums).where(eq(musicAlbums.id, id)).limit(1);
    return rows[0] ?? null;
  }
  ensureMemSeed();
  const idx = memAlbums.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  memAlbums[idx] = { ...memAlbums[idx], ...data, updatedAt: new Date() };
  return memAlbums[idx];
}

export async function deleteMusicAlbum(id: number) {
  const db = await getReadyDb();
  if (db) {
    // Detach tracks rather than losing uploaded audio, or delete tracks if desired
    await db.update(musicTracks).set({ albumId: null }).where(eq(musicTracks.albumId, id));
    await db.delete(musicAlbums).where(eq(musicAlbums.id, id));
    return { success: true };
  }
  ensureMemSeed();
  for (const t of memTracks) {
    if (t.albumId === id) t.albumId = null;
  }
  const idx = memAlbums.findIndex((a) => a.id === id);
  if (idx !== -1) memAlbums.splice(idx, 1);
  return { success: true };
}

// ── Admin Track CRUD (supports 40+ individual songs) ─────────────────────────

export async function createMusicTrack(input: {
  albumId?: number | null;
  title: string;
  trackNumber?: number;
  duration?: string | null;
  description?: string | null;
  priceInCents?: number | null;
  audioFileKey?: string | null;
  audioFileName?: string | null;
  audioMimeType?: string | null;
  previewFileKey?: string | null;
  previewUrl?: string | null;
  isSingle?: boolean;
  published?: boolean;
}) {
  const slug = `${slugify(input.title)}-${Date.now().toString(36).slice(-5)}-${Math.random().toString(36).slice(2, 5)}`;
  const db = await getReadyDb();
  if (db) {
    const [res] = await db.insert(musicTracks).values({
      albumId: input.albumId ?? null,
      slug,
      title: input.title.trim(),
      trackNumber: input.trackNumber ?? 1,
      duration: input.duration?.trim() || null,
      description: input.description?.trim() || null,
      priceInCents: input.priceInCents ?? null,
      audioFileKey: input.audioFileKey || null,
      audioFileName: input.audioFileName || null,
      audioMimeType: input.audioMimeType || null,
      previewFileKey: input.previewFileKey || null,
      previewUrl: input.previewUrl || null,
      isSingle: input.isSingle ?? true,
      published: input.published ?? true,
    });
    const insertedId = (res as any).insertId as number;
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, insertedId)).limit(1);
    return rows[0];
  }
  ensureMemSeed();
  const now = new Date();
  const track: MusicTrack = {
    id: memNextTrackId++,
    albumId: input.albumId ?? null,
    slug,
    title: input.title.trim(),
    trackNumber: input.trackNumber ?? 1,
    duration: input.duration?.trim() || null,
    description: input.description?.trim() || null,
    priceInCents: input.priceInCents ?? null,
    audioFileKey: input.audioFileKey || null,
    audioFileName: input.audioFileName || null,
    audioMimeType: input.audioMimeType || null,
    previewFileKey: input.previewFileKey || null,
    previewUrl: input.previewUrl || null,
    stripeProductId: null,
    stripePriceId: null,
    isSingle: input.isSingle ?? true,
    published: input.published ?? true,
    createdAt: now,
    updatedAt: now,
  };
  memTracks.push(track);
  return track;
}

export async function bulkCreateMusicTracks(input: {
  albumId?: number | null;
  titles: string[];
  startingTrackNumber?: number;
  priceInCents?: number | null;
}) {
  const created: MusicTrack[] = [];
  let num = input.startingTrackNumber ?? 1;
  for (const rawTitle of input.titles) {
    const title = rawTitle.trim();
    if (!title) continue;
    const track = await createMusicTrack({
      albumId: input.albumId ?? null,
      title,
      trackNumber: num++,
      priceInCents: input.priceInCents ?? null,
      isSingle: true,
      published: true,
    });
    if (track) created.push(track);
  }
  return created;
}

export async function updateMusicTrack(
  id: number,
  data: Partial<{
    albumId: number | null;
    title: string;
    trackNumber: number;
    duration: string | null;
    description: string | null;
    priceInCents: number | null;
    audioFileKey: string | null;
    audioFileName: string | null;
    audioMimeType: string | null;
    previewFileKey: string | null;
    previewUrl: string | null;
    isSingle: boolean;
    published: boolean;
  }>
) {
  const db = await getReadyDb();
  if (db) {
    await db
      .update(musicTracks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(musicTracks.id, id));
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, id)).limit(1);
    return rows[0] ?? null;
  }
  ensureMemSeed();
  const idx = memTracks.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  memTracks[idx] = { ...memTracks[idx], ...data, updatedAt: new Date() };
  return memTracks[idx];
}

export async function deleteMusicTrack(id: number) {
  const db = await getReadyDb();
  if (db) {
    await db.delete(musicTracks).where(eq(musicTracks.id, id));
    return { success: true };
  }
  ensureMemSeed();
  const idx = memTracks.findIndex((t) => t.id === id);
  if (idx !== -1) memTracks.splice(idx, 1);
  return { success: true };
}

// ── Checkout, Orders & Verified Download Delivery ────────────────────────────

export async function createMusicCheckout(input: {
  items: Array<{ type: "album" | "track"; id: number }>;
  origin: string;
  customerEmail?: string;
  customerName?: string;
  allowTestSamplePricing?: boolean;
}) {
  if (!input.items.length) {
    throw new Error("Please select at least one album or song to purchase.");
  }

  const catalog = await listMusicCatalog({ includeUnpublished: Boolean(input.allowTestSamplePricing) });
  const albumMap = new Map<number, CatalogAlbum>();
  const trackMap = new Map<number, { track: CatalogTrack; albumTitle: string | null }>();

  for (const album of catalog.albums) {
    albumMap.set(album.id, album);
    for (const track of album.tracks) {
      trackMap.set(track.id, { track, albumTitle: album.title });
    }
  }
  for (const single of catalog.standaloneSingles) {
    trackMap.set(single.id, { track: single, albumTitle: null });
  }

  const summaryItems: OrderSummaryItem[] = [];
  const unlockedTrackIds = new Set<number>();
  let totalAmount = 0;
  let primaryAlbumId: number | null = null;

  for (const reqItem of input.items) {
    if (reqItem.type === "album") {
      const album = albumMap.get(reqItem.id);
      if (!album) throw new Error(`Album #${reqItem.id} not found.`);
      const unitAmount =
        album.priceInCents != null && album.priceInCents > 0
          ? album.priceInCents
          : input.allowTestSamplePricing
          ? 100 // $1.00 test-only sample amount when admin runs a test before setting prices
          : null;
      if (unitAmount == null) {
        throw new Error(
          `Pricing has not been set for "${album.title}" yet. Set a price in Admin → Music Store when ready.`
        );
      }
      primaryAlbumId = primaryAlbumId ?? album.id;
      for (const t of album.tracks) {
        unlockedTrackIds.add(t.id);
      }
      summaryItems.push({
        name: `${album.title} (Digital Album — ${album.tracks.length} Tracks)`,
        quantity: 1,
        amountTotal: unitAmount,
        currency: "usd",
        itemType: "album",
        albumId: album.id,
      });
      totalAmount += unitAmount;
    } else {
      const entry = trackMap.get(reqItem.id);
      if (!entry) throw new Error(`Song #${reqItem.id} not found.`);
      const { track, albumTitle } = entry;
      const unitAmount =
        track.priceInCents != null && track.priceInCents > 0
          ? track.priceInCents
          : input.allowTestSamplePricing
          ? 50 // $0.50 test-only sample amount when admin runs a test before setting prices
          : null;
      if (unitAmount == null) {
        throw new Error(
          `Pricing has not been set for "${track.title}" yet. Set a price in Admin → Music Store when ready.`
        );
      }
      unlockedTrackIds.add(track.id);
      summaryItems.push({
        name: albumTitle ? `${track.title} — ${albumTitle} (Single Track)` : `${track.title} (Single Track)`,
        quantity: 1,
        amountTotal: unitAmount,
        currency: "usd",
        itemType: "track",
        albumId: track.albumId,
        trackId: track.id,
      });
      totalAmount += unitAmount;
    }
  }

  const downloadToken = crypto.randomBytes(24).toString("hex");
  const mode = getStripeMode();
  const stripe = getStripeClient();
  const itemType =
    input.items.length === 1 ? input.items[0].type : "cart";
  const trackIdsArray = Array.from(unlockedTrackIds);

  let sessionId: string;
  let checkoutUrl: string;

  if (stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: summaryItems.map((item) => ({
        price_data: {
          currency: item.currency,
          unit_amount: item.amountTotal,
          product_data: {
            name: item.name,
            description:
              item.itemType === "album"
                ? "Digital album download by Les LaMotte"
                : "Digital song download by Les LaMotte",
          },
        },
        quantity: item.quantity,
      })),
      customer_email: input.customerEmail || undefined,
      metadata: {
        order_type: "music",
        download_token: downloadToken,
        stripe_mode: mode,
        item_type: itemType,
        track_ids: JSON.stringify(trackIdsArray),
      },
      allow_promotion_codes: true,
      success_url: `${input.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${input.origin}/music-store`,
    });
    sessionId = session.id;
    checkoutUrl = session.url!;
  } else if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Live Stripe checkout is not configured yet. Set STRIPE_SECRET_KEY (sk_live_...) in your hosting environment."
    );
  } else {
    // Non-production local/test sandbox fallback when STRIPE_SECRET_KEY is not set
    sessionId = `cs_demo_${crypto.randomBytes(12).toString("hex")}`;
    checkoutUrl = `${input.origin}/test-checkout?session_id=${encodeURIComponent(sessionId)}`;
  }

  await saveMusicOrder({
    sessionId,
    downloadToken,
    stripeMode: mode,
    itemType,
    albumId: primaryAlbumId,
    trackIdsJson: JSON.stringify(trackIdsArray),
    itemsSummaryJson: JSON.stringify(summaryItems),
    customerEmail: input.customerEmail ?? null,
    customerName: input.customerName ?? null,
    amountTotal: totalAmount,
    currency: "usd",
    paymentStatus: "pending",
  });

  return {
    url: checkoutUrl,
    sessionId,
    mode,
  };
}

async function saveMusicOrder(data: {
  sessionId: string;
  downloadToken: string;
  stripeMode: string;
  itemType: string;
  albumId: number | null;
  trackIdsJson: string;
  itemsSummaryJson: string;
  customerEmail: string | null;
  customerName: string | null;
  amountTotal: number;
  currency: string;
  paymentStatus: string;
}) {
  const db = await getReadyDb();
  if (db) {
    await db.insert(musicOrders).values(data);
    return;
  }
  ensureMemSeed();
  const now = new Date();
  memOrders.unshift({
    id: memNextOrderId++,
    ...data,
    downloadCount: 0,
    createdAt: now,
    updatedAt: now,
  });
}

export async function getMusicOrderBySessionId(sessionId: string): Promise<MusicOrder | null> {
  const db = await getReadyDb();
  if (db) {
    const rows = await db
      .select()
      .from(musicOrders)
      .where(eq(musicOrders.sessionId, sessionId))
      .limit(1);
    return rows[0] ?? null;
  }
  ensureMemSeed();
  return memOrders.find((o) => o.sessionId === sessionId) ?? null;
}

export async function getMusicOrderByToken(token: string): Promise<MusicOrder | null> {
  const db = await getReadyDb();
  if (db) {
    const rows = await db
      .select()
      .from(musicOrders)
      .where(eq(musicOrders.downloadToken, token))
      .limit(1);
    return rows[0] ?? null;
  }
  ensureMemSeed();
  return memOrders.find((o) => o.downloadToken === token) ?? null;
}

export async function markMusicOrderPaid(
  sessionId: string,
  details: { customerEmail?: string | null; customerName?: string | null; amountTotal?: number }
) {
  const db = await getReadyDb();
  if (db) {
    const updateData: Record<string, unknown> = {
      paymentStatus: "paid",
      updatedAt: new Date(),
    };
    if (details.customerEmail) updateData.customerEmail = details.customerEmail;
    if (details.customerName) updateData.customerName = details.customerName;
    if (details.amountTotal != null) updateData.amountTotal = details.amountTotal;
    await db
      .update(musicOrders)
      .set(updateData)
      .where(eq(musicOrders.sessionId, sessionId));
    return getMusicOrderBySessionId(sessionId);
  }
  ensureMemSeed();
  const order = memOrders.find((o) => o.sessionId === sessionId);
  if (!order) return null;
  order.paymentStatus = "paid";
  if (details.customerEmail) order.customerEmail = details.customerEmail;
  if (details.customerName) order.customerName = details.customerName;
  if (details.amountTotal != null) order.amountTotal = details.amountTotal;
  order.updatedAt = new Date();
  return order;
}

export async function completeDemoOrder(input: {
  sessionId: string;
  customerEmail: string;
  customerName: string;
}) {
  if (!input.sessionId.startsWith("cs_demo_")) {
    throw new Error("Invalid temporary test session.");
  }
  const existing = await getMusicOrderBySessionId(input.sessionId);
  if (!existing) {
    throw new Error("Test order session not found.");
  }
  await markMusicOrderPaid(input.sessionId, {
    customerEmail: input.customerEmail.trim(),
    customerName: input.customerName.trim(),
  });
  return {
    success: true,
    redirectUrl: `/order-success?session_id=${encodeURIComponent(input.sessionId)}`,
  };
}

export async function buildDownloadTracksForOrder(order: MusicOrder): Promise<OrderDownloadTrack[]> {
  let trackIds: number[] = [];
  try {
    trackIds = JSON.parse(order.trackIdsJson || "[]");
  } catch {
    trackIds = [];
  }
  if (!trackIds.length) return [];

  const db = await getReadyDb();
  let tracks: MusicTrack[] = [];
  const albumTitleMap = new Map<number, string>();

  if (db) {
    tracks = await db
      .select()
      .from(musicTracks)
      .where(inArray(musicTracks.id, trackIds))
      .orderBy(asc(musicTracks.albumId), asc(musicTracks.trackNumber));
    const albums = await db.select().from(musicAlbums);
    for (const a of albums) albumTitleMap.set(a.id, a.title);
  } else {
    ensureMemSeed();
    const idSet = new Set(trackIds);
    tracks = memTracks.filter((t) => idSet.has(t.id));
    for (const a of memAlbums) albumTitleMap.set(a.id, a.title);
  }

  return tracks.map((t) => ({
    trackId: t.id,
    title: t.title,
    albumTitle: t.albumId != null ? albumTitleMap.get(t.albumId) ?? null : null,
    trackNumber: t.trackNumber,
    duration: t.duration,
    hasAudioFile: Boolean(t.audioFileKey),
    fileName: t.audioFileName,
    downloadUrl: `/api/music/download/${encodeURIComponent(order.downloadToken)}/${t.id}`,
  }));
}

export async function getRawTrackForDownload(token: string, trackId: number) {
  const order = await getMusicOrderByToken(token);
  if (!order || order.paymentStatus !== "paid") {
    return null;
  }
  let trackIds: number[] = [];
  try {
    trackIds = JSON.parse(order.trackIdsJson || "[]");
  } catch {
    trackIds = [];
  }
  if (!trackIds.includes(trackId)) {
    return null;
  }

  const db = await getReadyDb();
  let track: MusicTrack | null = null;
  if (db) {
    const rows = await db
      .select()
      .from(musicTracks)
      .where(eq(musicTracks.id, trackId))
      .limit(1);
    track = rows[0] ?? null;
    if (track) {
      await db
        .update(musicOrders)
        .set({ downloadCount: sql`${musicOrders.downloadCount} + 1` })
        .where(eq(musicOrders.id, order.id));
    }
  } else {
    ensureMemSeed();
    track = memTracks.find((t) => t.id === trackId) ?? null;
    if (track) {
      order.downloadCount = (order.downloadCount ?? 0) + 1;
    }
  }

  return track ? { order, track } : null;
}

export async function listMusicOrders() {
  const db = await getReadyDb();
  if (db) {
    return db.select().from(musicOrders).orderBy(desc(musicOrders.createdAt)).limit(100);
  }
  ensureMemSeed();
  return [...memOrders];
}
