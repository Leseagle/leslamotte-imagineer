import { boolean, date, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ── Blog Posts ──────────────────────────────────────────────────────────────
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 100 }).notNull().default("General"),
  readMinutes: int("readMinutes").notNull().default(3),
  published: boolean("published").notNull().default(false),
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ── Contact Submissions ─────────────────────────────────────────────────────
export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

// ── Newsletter Subscribers ──────────────────────────────────────────────────
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  firstName: varchar("firstName", { length: 100 }),
  source: varchar("source", { length: 100 }).default("footer"),
  active: boolean("active").notNull().default(true),
  marketingConsent: boolean("marketingConsent").notNull().default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

// ── Film Adaptation Inquiries ───────────────────────────────────────────────────────────────────────
export const filmInquiries = mysqlTable("film_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  company: varchar("company", { length: 255 }),
  email: varchar("email", { length: 320 }).notNull(),
  website: varchar("website", { length: 500 }),
  message: text("message"),
  priority: boolean("priority").notNull().default(false),
  adminNotes: text("adminNotes"),
  productionTypes: varchar("productionTypes", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FilmInquiry = typeof filmInquiries.$inferSelect;
export type InsertFilmInquiry = typeof filmInquiries.$inferInsert;

// ── Contact Tracker ───────────────────────────────────────────────────────────────────────────────────────
export const contactTracker = mysqlTable("contact_tracker", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  company: varchar("company", { length: 255 }),
  website: varchar("website", { length: 500 }),
  countryOfOrigin: varchar("countryOfOrigin", { length: 100 }),
  content: text("content"),
  contentOptions1: text("contentOptions1"),
  contentOptions2: text("contentOptions2"),
  whereIStand: text("whereIStand"),
  myActionRequired: text("myActionRequired"),
  cost: varchar("cost", { length: 100 }),
  priority: boolean("priority").default(false).notNull(),
  status: mysqlEnum("status", ["active", "follow-up", "closed"]).default("active").notNull(),
  respondBy: date("respondBy"),
  lastContact: date("lastContact"),
  dateEngaged: date("dateEngaged"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContactTracker = typeof contactTracker.$inferSelect;
export type InsertContactTracker = typeof contactTracker.$inferInsert;

// ── Contact Tracker Notes ─────────────────────────────────────────────────────
export const contactTrackerNotes = mysqlTable("contact_tracker_notes", {
  id: int("id").autoincrement().primaryKey(),
  contactId: int("contactId").notNull(),
  note: text("note").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactTrackerNote = typeof contactTrackerNotes.$inferSelect;
export type InsertContactTrackerNote = typeof contactTrackerNotes.$inferInsert;

// ── Media Kit Assets ──────────────────────────────────────────────────────────
export const mediaKitAssets = mysqlTable("media_kit_assets", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["headshot", "logo", "bio", "press-release", "other"]).notNull().default("other"),
  description: text("description"),
  fileUrl: varchar("fileUrl", { length: 1024 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileType: varchar("fileType", { length: 100 }),
  thumbnailUrl: varchar("thumbnailUrl", { length: 1024 }),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type MediaKitAsset = typeof mediaKitAssets.$inferSelect;
export type InsertMediaKitAsset = typeof mediaKitAssets.$inferInsert;

// ── Nav Settings ──────────────────────────────────────────────────────────────
export const navSettings = mysqlTable("nav_settings", {
  id: int("id").autoincrement().primaryKey(),
  navKey: varchar("navKey", { length: 100 }).notNull().unique(),
  label: varchar("label", { length: 100 }).notNull(),
  visible: boolean("visible").notNull().default(true),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type NavSetting = typeof navSettings.$inferSelect;
export type InsertNavSetting = typeof navSettings.$inferInsert;

// ── Business Proposals ────────────────────────────────────────────────────────────
export const businessProposals = mysqlTable("business_proposals", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type BusinessProposal = typeof businessProposals.$inferSelect;
export type InsertBusinessProposal = typeof businessProposals.$inferInsert;

// ── Private Contacts (token-gated, no public links) ──────────────────────────
export const privateContacts = mysqlTable("private_contacts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 500 }),
  company: varchar("company", { length: 255 }),
  countryOfOrigin: varchar("countryOfOrigin", { length: 255 }),
  content: text("content"),
  contentOptions1: text("contentOptions1"),
  contentOptions2: text("contentOptions2"),
  whereIStand: text("whereIStand"),
  myActionRequired: text("myActionRequired"),
  cost: varchar("cost", { length: 255 }),
  lastContact: varchar("lastContact", { length: 20 }),
  respondBy: varchar("respondBy", { length: 20 }),
  dateEngaged: varchar("dateEngaged", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PrivateContact = typeof privateContacts.$inferSelect;
export type InsertPrivateContact = typeof privateContacts.$inferInsert;

// ── Email Template Overrides ────────────────────────────────────────────────
// Stores admin-edited subject/body overrides for each email template key.
// When a row exists for a key, it is used instead of the hardcoded default.
export const emailTemplates = mysqlTable("email_templates", {
  id: int("id").autoincrement().primaryKey(),
  templateKey: varchar("templateKey", { length: 64 }).notNull().unique(),
  subject: varchar("subject", { length: 500 }),
  bodyOverride: text("bodyOverride"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;

// ── Music Store: Albums (unlimited — supports original & redo/remastered editions) ──
export const musicAlbums = mysqlTable("music_albums", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 255 }),
  year: varchar("year", { length: 16 }).default("2026"),
  description: text("description"),
  badge: varchar("badge", { length: 100 }),
  badgeColor: varchar("badgeColor", { length: 32 }).default("gold"),
  editionType: varchar("editionType", { length: 32 }).notNull().default("original"),
  // Nullable: null means "price not set yet" (Les enters prices when ready)
  priceInCents: int("priceInCents"),
  coverImageUrl: varchar("coverImageUrl", { length: 1024 }),
  coverImageKey: varchar("coverImageKey", { length: 512 }),
  zipFileKey: varchar("zipFileKey", { length: 512 }),
  stripeProductId: varchar("stripeProductId", { length: 128 }),
  stripePriceId: varchar("stripePriceId", { length: 128 }),
  published: boolean("published").notNull().default(true),
  sortOrder: int("sortOrder").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type MusicAlbum = typeof musicAlbums.$inferSelect;
export type InsertMusicAlbum = typeof musicAlbums.$inferInsert;

// ── Music Store: Individual Songs / Tracks (unlimited — easily holds 40+ songs) ──
export const musicTracks = mysqlTable("music_tracks", {
  id: int("id").autoincrement().primaryKey(),
  albumId: int("albumId"),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  trackNumber: int("trackNumber").notNull().default(1),
  duration: varchar("duration", { length: 16 }),
  description: text("description"),
  // Nullable: null means "price not set yet" (Les enters prices when ready)
  priceInCents: int("priceInCents"),
  audioFileKey: varchar("audioFileKey", { length: 512 }),
  audioFileName: varchar("audioFileName", { length: 255 }),
  audioMimeType: varchar("audioMimeType", { length: 100 }),
  previewFileKey: varchar("previewFileKey", { length: 512 }),
  previewUrl: varchar("previewUrl", { length: 1024 }),
  stripeProductId: varchar("stripeProductId", { length: 128 }),
  stripePriceId: varchar("stripePriceId", { length: 128 }),
  isSingle: boolean("isSingle").notNull().default(true),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type MusicTrack = typeof musicTracks.$inferSelect;
export type InsertMusicTrack = typeof musicTracks.$inferInsert;

// ── Music Store: Orders & Verified Download Delivery ───────────────────────────
export const musicOrders = mysqlTable("music_orders", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("sessionId", { length: 255 }).notNull().unique(),
  downloadToken: varchar("downloadToken", { length: 128 }).notNull().unique(),
  stripeMode: varchar("stripeMode", { length: 16 }).notNull().default("test"),
  itemType: varchar("itemType", { length: 32 }).notNull().default("cart"),
  albumId: int("albumId"),
  trackIdsJson: text("trackIdsJson"),
  itemsSummaryJson: text("itemsSummaryJson"),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerName: varchar("customerName", { length: 255 }),
  amountTotal: int("amountTotal").notNull().default(0),
  currency: varchar("currency", { length: 16 }).notNull().default("usd"),
  paymentStatus: varchar("paymentStatus", { length: 32 }).notNull().default("pending"),
  downloadCount: int("downloadCount").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type MusicOrder = typeof musicOrders.$inferSelect;
export type InsertMusicOrder = typeof musicOrders.$inferInsert;

export const podcastEpisodes = mysqlTable("podcast_episodes", {
  id: int("id").autoincrement().primaryKey(),
  episodeNumber: int("episodeNumber").notNull().default(1),
  slug: varchar("slug", { length: 191 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull().default("Motivation"),
  duration: varchar("duration", { length: 32 }).notNull().default("30 min"),
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  audioUrl: text("audioUrl"),
  audioFileKey: varchar("audioFileKey", { length: 512 }),
  audioSizeBytes: int("audioSizeBytes"),
  audioMimeType: varchar("audioMimeType", { length: 128 }),
  videoUrl: text("videoUrl"),
  coverImageUrl: text("coverImageUrl"),
  externalUrl: text("externalUrl"),
  published: boolean("published").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PodcastEpisode = typeof podcastEpisodes.$inferSelect;
export type InsertPodcastEpisode = typeof podcastEpisodes.$inferInsert;
