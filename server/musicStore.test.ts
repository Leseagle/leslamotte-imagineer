import { describe, expect, it } from "vitest";
import {
  listMusicCatalog,
  createMusicAlbum,
  bulkCreateMusicTracks,
  updateMusicAlbum,
  updateMusicTrack,
  createMusicCheckout,
  completeDemoOrder,
  getMusicOrderBySessionId,
  buildDownloadTracksForOrder,
  getRawTrackForDownload,
} from "./musicStoreService";

describe("Music Store catalog, 40+ songs, and Stripe Test Mode", () => {
  it("loads initial catalog with no prices set and Les's email configured", async () => {
    const catalog = await listMusicCatalog({ includeUnpublished: true });
    expect(catalog.stripeAccountEmail).toBe("les@leslamotte.com");
    expect(catalog.albums.length).toBeGreaterThanOrEqual(3);
    expect(catalog.albums[0].title).toBe("Sonrise: A New Tomorrow");
    expect(catalog.albums[0].tracks[0].title).toBe("Sonrise");
    for (const album of catalog.albums) {
      expect(album.priceInCents).toBeNull();
      for (const track of album.tracks) {
        expect(track.priceInCents).toBeNull();
      }
    }
  });

  it("supports redo albums and 40+ individual songs without prices set", async () => {
    const redoAlbum = await createMusicAlbum({
      title: "Sonrise (2026 Redo Edition)",
      year: "2026",
      editionType: "redo",
      priceInCents: null,
    });
    expect(redoAlbum).toBeTruthy();
    expect(redoAlbum!.editionType).toBe("redo");
    expect(redoAlbum!.priceInCents).toBeNull();

    const fortyTitles = Array.from({ length: 40 }, (_, i) => `Song ${i + 1}`);
    const created = await bulkCreateMusicTracks({
      albumId: redoAlbum!.id,
      titles: fortyTitles,
      priceInCents: null,
    });
    expect(created).toHaveLength(40);
    expect(created[0].priceInCents).toBeNull();

    const catalog = await listMusicCatalog({ includeUnpublished: true });
    expect(catalog.stats.totalTracks).toBeGreaterThanOrEqual(40);
  });

  it("blocks public checkout on unpriced items until Les sets prices", async () => {
    const catalog = await listMusicCatalog({ includeUnpublished: true });
    const firstAlbum = catalog.albums[0];
    await expect(
      createMusicCheckout({
        items: [{ type: "album", id: firstAlbum.id }],
        origin: "https://lightpink-fox-248357.hostingersite.com",
        allowTestSamplePricing: false,
      })
    ).rejects.toThrow(/Pricing has not been set/i);
  });

  it("completes temporary Stripe Test Sandbox checkout and unlocks album + individual song downloads", async () => {
    const catalog = await listMusicCatalog({ includeUnpublished: true });
    const album = catalog.albums[0];
    const singleTrack = catalog.albums[1].tracks[0];

    // Admin can run a test checkout even before public prices are entered
    const checkout = await createMusicCheckout({
      items: [
        { type: "album", id: album.id },
        { type: "track", id: singleTrack.id },
      ],
      origin: "https://lightpink-fox-248357.hostingersite.com",
      allowTestSamplePricing: true,
    });
    expect(checkout.sessionId.startsWith("cs_demo_")).toBe(true);
    expect(checkout.url).toContain("/test-checkout?session_id=");

    // Before payment completes, download access is denied
    const pendingOrder = await getMusicOrderBySessionId(checkout.sessionId);
    expect(pendingOrder?.paymentStatus).toBe("pending");
    const blockedAccess = await getRawTrackForDownload(pendingOrder!.downloadToken, singleTrack.id);
    expect(blockedAccess).toBeNull();

    // Complete temporary test payment
    const completed = await completeDemoOrder({
      sessionId: checkout.sessionId,
      customerEmail: "les@leslamotte.com",
      customerName: "Les LaMotte",
    });
    expect(completed.success).toBe(true);

    const paidOrder = await getMusicOrderBySessionId(checkout.sessionId);
    expect(paidOrder?.paymentStatus).toBe("paid");

    const downloads = await buildDownloadTracksForOrder(paidOrder!);
    expect(downloads.length).toBe(album.tracks.length + 1);
    expect(downloads.some((d) => d.trackId === singleTrack.id)).toBe(true);

    // Paid download token unlocks purchased track, rejects unpurchased track
    const allowedAccess = await getRawTrackForDownload(paidOrder!.downloadToken, singleTrack.id);
    expect(allowedAccess).not.toBeNull();
    const otherTrack = catalog.albums[2].tracks[0];
    const deniedOther = await getRawTrackForDownload(paidOrder!.downloadToken, otherTrack.id);
    expect(deniedOther).toBeNull();

    // Verify setting and clearing prices works cleanly
    const updatedAlbum = await updateMusicAlbum(album.id, { priceInCents: 999 });
    expect(updatedAlbum?.priceInCents).toBe(999);
    const clearedAlbum = await updateMusicAlbum(album.id, { priceInCents: null });
    expect(clearedAlbum?.priceInCents).toBeNull();

    const updatedTrack = await updateMusicTrack(singleTrack.id, { priceInCents: 99 });
    expect(updatedTrack?.priceInCents).toBe(99);
    const clearedTrack = await updateMusicTrack(singleTrack.id, { priceInCents: null });
    expect(clearedTrack?.priceInCents).toBeNull();
  });
});
