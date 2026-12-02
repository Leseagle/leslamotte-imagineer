import { eq, desc, count, and, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, blogPosts, contactSubmissions, newsletterSubscribers, filmInquiries, contactTracker, contactTrackerNotes, mediaKitAssets, navSettings, businessProposals, privateContacts, emailTemplates, InsertBlogPost, InsertContactSubmission, InsertNewsletterSubscriber, InsertFilmInquiry, InsertContactTracker, InsertContactTrackerNote, InsertMediaKitAsset, InsertBusinessProposal, InsertPrivateContact } from "../drizzle/schema";
import { ENV, getAllowedAdminEmails } from './_core/env';
import { ensureDatabaseTables } from './dbInit';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    // Admin emails configured via ADMIN_EMAILS env var — promoted to admin on login
    const allowedAdminEmails = getAllowedAdminEmails();
    const isAdminEmail = Boolean(
      user.email && allowedAdminEmails.includes(user.email.toLowerCase())
    );
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId || isAdminEmail) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ── Blog ────────────────────────────────────────────────────────────────────

export async function listPublishedPosts() {
  const db = await getDb();
  if (!db) return [];
  try {
    await ensureDatabaseTables();
    return await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.published, true))
      .orderBy(desc(blogPosts.publishedAt));
  } catch (err) {
    console.warn("[Database] listPublishedPosts fallback:", err instanceof Error ? err.message : String(err));
    return [];
  }
}

export async function getPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    await ensureDatabaseTables();
    const result = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
    return result[0];
  } catch (err) {
    console.warn("[Database] getPostById fallback:", err instanceof Error ? err.message : String(err));
    return undefined;
  }
}

export async function createPost(data: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(blogPosts).values(data);
}

export async function listAllPosts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
}

export async function updatePost(id: number, data: Partial<InsertBlogPost>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(blogPosts).set({ ...data, updatedAt: new Date() }).where(eq(blogPosts.id, id));
}

export async function deletePost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

export async function togglePostPublished(id: number, published: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(blogPosts)
    .set({ published, ...(published ? { publishedAt: new Date() } : {}), updatedAt: new Date() })
    .where(eq(blogPosts.id, id));
}

// ── Contact ─────────────────────────────────────────────────────────────────

export async function saveContactSubmission(data: InsertContactSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await ensureDatabaseTables();
  await db.insert(contactSubmissions).values(data);
}

export async function listContactSubmissions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
}

/** Admin: list all contact submissions with optional search */
export async function listAllContactSubmissions(search?: string) {
  const db = await getDb();
  if (!db) return [];
  const query = db
    .select()
    .from(contactSubmissions)
    .orderBy(desc(contactSubmissions.createdAt));
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return query.where(
      or(
        like(contactSubmissions.name, term),
        like(contactSubmissions.email, term),
        like(contactSubmissions.subject, term),
        like(contactSubmissions.message, term)
      )
    );
  }
  return query;
}

/** Admin: aggregate stats for contact submissions */
export async function getContactStats() {
  const db = await getDb();
  if (!db) return { total: 0, thisWeek: 0, thisMonth: 0 };

  const [totalRow] = await db
    .select({ value: count() })
    .from(contactSubmissions);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [weekRow] = await db
    .select({ value: count() })
    .from(contactSubmissions)
    .where(sql`${contactSubmissions.createdAt} >= ${startOfWeek}`);

  const [monthRow] = await db
    .select({ value: count() })
    .from(contactSubmissions)
    .where(sql`${contactSubmissions.createdAt} >= ${startOfMonth}`);

  return {
    total: totalRow?.value ?? 0,
    thisWeek: weekRow?.value ?? 0,
    thisMonth: monthRow?.value ?? 0,
  };
}

/** Admin: delete a contact submission by id */
export async function deleteContactSubmission(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));
}

// ── Newsletter ────────────────────────────────────────────────────────────────────────

/** Returns true if newly subscribed, false if email already existed. */
export async function subscribeToNewsletter(
  data: InsertNewsletterSubscriber
): Promise<{ isNew: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await ensureDatabaseTables();

  // Check for existing subscriber first
  const existing = await db
    .select({ id: newsletterSubscribers.id, active: newsletterSubscribers.active })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, data.email.toLowerCase()))
    .limit(1);

  if (existing.length > 0) {
    // Re-activate and update consent if they had previously unsubscribed
    await db
      .update(newsletterSubscribers)
      .set({
        active: true,
        marketingConsent: data.marketingConsent ?? false,
      })
      .where(eq(newsletterSubscribers.email, data.email.toLowerCase()));
    return { isNew: false };
  }

  await db.insert(newsletterSubscribers).values({
    ...data,
    email: data.email.toLowerCase(),
  });
  return { isNew: true };
}

export async function listNewsletterSubscribers() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.active, true))
    .orderBy(desc(newsletterSubscribers.createdAt));
}

/** Admin: list ALL subscribers (active + inactive) with optional search */
export async function listAllSubscribers(search?: string) {
  const db = await getDb();
  if (!db) return [];
  const query = db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return query.where(
      or(
        like(newsletterSubscribers.email, term),
        like(newsletterSubscribers.firstName, term)
      )
    );
  }
  return query;
}

/** Admin: aggregate stats */
export async function getSubscriberStats() {
  const db = await getDb();
  if (!db) return { total: 0, active: 0, inactive: 0, thisMonth: 0 };

  const [totalRow] = await db
    .select({ value: count() })
    .from(newsletterSubscribers);

  const [activeRow] = await db
    .select({ value: count() })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.active, true));

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [monthRow] = await db
    .select({ value: count() })
    .from(newsletterSubscribers)
    .where(
      and(
        eq(newsletterSubscribers.active, true),
        sql`${newsletterSubscribers.createdAt} >= ${startOfMonth}`
      )
    );

  const total = totalRow?.value ?? 0;
  const active = activeRow?.value ?? 0;
  return {
    total,
    active,
    inactive: total - active,
    thisMonth: monthRow?.value ?? 0,
  };
}

/** Admin: deactivate (soft-delete) a subscriber by id */
export async function deactivateSubscriber(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(newsletterSubscribers)
    .set({ active: false })
    .where(eq(newsletterSubscribers.id, id));
}

/** Admin: reactivate a subscriber by id */
export async function reactivateSubscriber(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(newsletterSubscribers)
    .set({ active: true })
    .where(eq(newsletterSubscribers.id, id));
}
/** Admin: permanently delete a subscriber by id */
export async function hardDeleteSubscriber(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.id, id));
}

// ── Film Inquiries ───────────────────────────────────────────────────────────────────────────────────────

export async function saveFilmInquiry(data: InsertFilmInquiry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await ensureDatabaseTables();
  await db.insert(filmInquiries).values(data);
}

export async function listAllFilmInquiries(search?: string) {
  const db = await getDb();
  if (!db) return [];
  const query = db
    .select()
    .from(filmInquiries)
    // Priority items first, then newest
    .orderBy(desc(filmInquiries.priority), desc(filmInquiries.createdAt));
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return query.where(
      or(
        like(filmInquiries.firstName, term),
        like(filmInquiries.lastName, term),
        like(filmInquiries.email, term),
        like(filmInquiries.company, term)
      )
    );
  }
  return query;
}

export async function toggleFilmInquiryPriority(id: number, priority: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(filmInquiries).set({ priority }).where(eq(filmInquiries.id, id));
}

export async function updateFilmInquiryNotes(id: number, adminNotes: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(filmInquiries).set({ adminNotes }).where(eq(filmInquiries.id, id));
}

export async function getFilmInquiryStats() {
  const db = await getDb();
  if (!db) return { total: 0, thisWeek: 0, thisMonth: 0 };

  const [totalRow] = await db.select({ value: count() }).from(filmInquiries);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [weekRow] = await db
    .select({ value: count() })
    .from(filmInquiries)
    .where(sql`${filmInquiries.createdAt} >= ${startOfWeek}`);

  const [monthRow] = await db
    .select({ value: count() })
    .from(filmInquiries)
    .where(sql`${filmInquiries.createdAt} >= ${startOfMonth}`);

  return {
    total: totalRow?.value ?? 0,
    thisWeek: weekRow?.value ?? 0,
    thisMonth: monthRow?.value ?? 0,
  };
}

export async function deleteFilmInquiry(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(filmInquiries).where(eq(filmInquiries.id, id));
}

// ── Contact Tracker ────────────────────────────────────────────────────────
export async function listContactTrackers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactTracker).orderBy(desc(contactTracker.updatedAt));
}
export async function getContactTracker(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [row] = await db.select().from(contactTracker).where(eq(contactTracker.id, id));
  return row ?? null;
}
export async function createContactTracker(data: InsertContactTracker) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(contactTracker).values(data);
  return result;
}
export async function updateContactTracker(id: number, data: Partial<InsertContactTracker>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(contactTracker).set(data).where(eq(contactTracker.id, id));
}
export async function deleteContactTracker(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(contactTracker).where(eq(contactTracker.id, id));
}

// ── Contact Tracker Notes ──────────────────────────────────────────────────
export async function listContactTrackerNotes(contactId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactTrackerNotes)
    .where(eq(contactTrackerNotes.contactId, contactId))
    .orderBy(desc(contactTrackerNotes.createdAt));
}
export async function addContactTrackerNote(data: InsertContactTrackerNote) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(contactTrackerNotes).values(data);
  return result;
}
export async function deleteContactTrackerNote(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(contactTrackerNotes).where(eq(contactTrackerNotes.id, id));
}

// ── Media Kit Assets ──────────────────────────────────────────────────────────
export async function listMediaKitAssets() {
  const db = await getDb();
  if (!db) return [];
  try {
    await ensureDatabaseTables();
    return await db.select().from(mediaKitAssets).orderBy(mediaKitAssets.sortOrder, mediaKitAssets.createdAt);
  } catch (err) {
    console.warn("[Database] listMediaKitAssets fallback:", err instanceof Error ? err.message : String(err));
    return [];
  }
}

export async function createMediaKitAsset(data: InsertMediaKitAsset) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(mediaKitAssets).values(data);
}

export async function deleteMediaKitAsset(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [asset] = await db.select().from(mediaKitAssets).where(eq(mediaKitAssets.id, id));
  await db.delete(mediaKitAssets).where(eq(mediaKitAssets.id, id));
  return asset;
}

// ── Nav Settings ──────────────────────────────────────────────────────────────
const DEFAULT_NAV_SETTINGS = [
  { navKey: "home",      label: "Home" },
  { navKey: "speaking",  label: "Speaking" },
  { navKey: "books",     label: "Author" },
  { navKey: "music",       label: "Music" },
  { navKey: "music-store", label: "Music Store" },
  { navKey: "portfolio", label: "Portfolio" },
  { navKey: "radio",     label: "Media" },
  { navKey: "film",      label: "Film" },
  { navKey: "media-kit", label: "Media Kit" },
  { navKey: "contact",   label: "Contact" },
  { navKey: "members",   label: "Members" },
];

export async function getNavSettings() {
  const fallbackDefaults = () =>
    DEFAULT_NAV_SETTINGS.map((s, idx) => ({
      id: idx + 1,
      navKey: s.navKey,
      label: s.label,
      visible: true,
      updatedAt: new Date(),
    }));

  const db = await getDb();
  if (!db) return fallbackDefaults();
  try {
    await ensureDatabaseTables();
    const existing = await db.select().from(navSettings).orderBy(navSettings.id);
    // Auto-seed missing keys (runs on first load or when new keys are added)
    const existingKeys = new Set(existing.map((e) => e.navKey));
    const missing = DEFAULT_NAV_SETTINGS.filter((s) => !existingKeys.has(s.navKey));
    if (missing.length > 0) {
      for (const s of missing) {
        await db.insert(navSettings)
          .values({ navKey: s.navKey, label: s.label, visible: true })
          .onDuplicateKeyUpdate({ set: { label: s.label } });
      }
      return await db.select().from(navSettings).orderBy(navSettings.id);
    }
    return existing;
  } catch (err) {
    console.warn("[Database] getNavSettings fallback:", err instanceof Error ? err.message : String(err));
    return fallbackDefaults();
  }
}
export async function upsertNavSetting(navKey: string, label: string, visible: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(navSettings)
    .values({ navKey, label, visible })
    .onDuplicateKeyUpdate({ set: { visible, label } });
}
export async function bulkUpdateNavSettings(settings: { navKey: string; label: string; visible: boolean }[]) {
  for (const s of settings) {
    await upsertNavSetting(s.navKey, s.label, s.visible);
  }
}

// ── Business Proposals ────────────────────────────────────────────────────────
export async function saveBusinessProposal(data: InsertBusinessProposal) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await ensureDatabaseTables();
  await db.insert(businessProposals).values(data);
}

export async function listAllBusinessProposals() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(businessProposals).orderBy(desc(businessProposals.createdAt));
}

export async function deleteBusinessProposal(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(businessProposals).where(eq(businessProposals.id, id));
}

// ── Private Contacts ──────────────────────────────────────────────────────────
export async function listPrivateContacts() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(privateContacts).orderBy(privateContacts.createdAt);
}

export async function createPrivateContact(data: InsertPrivateContact) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(privateContacts).values(data);
  return result;
}

export async function updatePrivateContact(id: number, data: Partial<InsertPrivateContact>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(privateContacts).set(data).where(eq(privateContacts.id, id));
}

export async function deletePrivateContact(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(privateContacts).where(eq(privateContacts.id, id));
}

// ── Email Template Overrides ────────────────────────────────────────────────────

export async function getEmailTemplate(key: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(emailTemplates).where(eq(emailTemplates.templateKey, key)).limit(1);
  return rows[0] ?? null;
}

export async function upsertEmailTemplate(key: string, subject: string | null, bodyOverride: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .insert(emailTemplates)
    .values({ templateKey: key, subject, bodyOverride })
    .onDuplicateKeyUpdate({ set: { subject, bodyOverride } });
}

export async function deleteEmailTemplate(key: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(emailTemplates).where(eq(emailTemplates.templateKey, key));
}
