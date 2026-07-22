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
