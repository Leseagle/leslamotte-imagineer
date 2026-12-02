import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module
vi.mock("./db", () => ({
  listPublishedPosts: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Test Post",
      slug: "test-post",
      excerpt: "A test excerpt",
      content: "Full content here",
      category: "General",
      readMinutes: 3,
      published: true,
      publishedAt: new Date("2025-01-01"),
      createdAt: new Date("2025-01-01"),
      updatedAt: new Date("2025-01-01"),
    },
  ]),
  getPostById: vi.fn().mockResolvedValue({
    id: 1,
    title: "Test Post",
    slug: "test-post",
    excerpt: "A test excerpt",
    content: "Full content here",
    category: "General",
    readMinutes: 3,
    published: true,
    publishedAt: new Date("2025-01-01"),
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01"),
  }),
  createPost: vi.fn().mockResolvedValue(undefined),
  saveContactSubmission: vi.fn().mockResolvedValue(undefined),
  listContactSubmissions: vi.fn().mockResolvedValue([]),
  listAllContactSubmissions: vi.fn().mockResolvedValue([
    { id: 1, name: "Jane Doe", email: "jane@example.com", subject: "Speaking inquiry", message: "I would love to book Les.", createdAt: new Date() },
    { id: 2, name: "John Smith", email: "john@example.com", subject: null, message: "Great books!", createdAt: new Date() },
  ]),
  getContactStats: vi.fn().mockResolvedValue({ total: 5, thisWeek: 2, thisMonth: 4 }),
  deleteContactSubmission: vi.fn().mockResolvedValue(undefined),
  subscribeToNewsletter: vi.fn().mockResolvedValue({ isNew: true }),
  listNewsletterSubscribers: vi.fn().mockResolvedValue([]),
  listAllSubscribers: vi.fn().mockResolvedValue([
    { id: 1, email: "alice@example.com", firstName: "Alice", source: "footer", active: true, createdAt: new Date() },
    { id: 2, email: "bob@example.com", firstName: null, source: "home", active: false, createdAt: new Date() },
  ]),
  getSubscriberStats: vi.fn().mockResolvedValue({ total: 2, active: 1, inactive: 1, thisMonth: 1 }),
  deactivateSubscriber: vi.fn().mockResolvedValue(undefined),
  reactivateSubscriber: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock email module to prevent real HTTP calls in tests
vi.mock("./email", () => ({
  sendContactNotification: vi.fn().mockResolvedValue(true),
  sendFilmInquiryNotification: vi.fn().mockResolvedValue(true),
}));

function createPublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("blog.listPosts", () => {
  it("returns published posts for public users", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const posts = await caller.blog.listPosts();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).toHaveProperty("title");
  });
});

describe("blog.getPost", () => {
  it("returns a post by id", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const post = await caller.blog.getPost({ id: 1 });
    expect(post).toBeDefined();
    expect(post?.title).toBe("Test Post");
  });
});

describe("contact.submit", () => {
  it("accepts a valid contact submission", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.contact.submit({
      name: "Jane Doe",
      email: "jane@example.com",
      subject: "Speaking Inquiry",
      message: "I would love to book Les for our conference.",
    });
    expect(result).toEqual({ success: true });
  });

  it("rejects a submission with a short message", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.contact.submit({
        name: "Jane",
        email: "jane@example.com",
        message: "Hi",
      })
    ).rejects.toThrow();
  });

  it("rejects a submission with an invalid email", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.contact.submit({
        name: "Jane",
        email: "not-an-email",
        message: "This is a valid length message for testing purposes.",
      })
    ).rejects.toThrow();
  });
});

describe("contact.listSubmissions", () => {
  it("allows admin to list submissions", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.contact.listSubmissions();
    expect(Array.isArray(result)).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.contact.listSubmissions()).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("newsletter.subscribe", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset to default "new subscriber" behavior
    const db = await import("./db");
    vi.mocked(db.subscribeToNewsletter).mockResolvedValue({ isNew: true });
  });

  it("accepts a valid email and returns success + isNew=true", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.newsletter.subscribe({
      email: "subscriber@example.com",
      firstName: "Alex",
      source: "footer",
    });
    expect(result).toEqual({ success: true, isNew: true });
  });

  it("accepts subscription without optional fields", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.newsletter.subscribe({
      email: "minimal@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email address", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.newsletter.subscribe({ email: "not-an-email" })
    ).rejects.toThrow();
  });

  it("returns isNew=false for duplicate email", async () => {
    const db = await import("./db");
    vi.mocked(db.subscribeToNewsletter).mockResolvedValueOnce({ isNew: false });
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.newsletter.subscribe({
      email: "existing@example.com",
    });
    expect(result).toEqual({ success: true, isNew: false });
  });
});

describe("newsletter.listSubscribers", () => {
  it("allows admin to list subscribers", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.newsletter.listSubscribers();
    expect(Array.isArray(result)).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.newsletter.listSubscribers()).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("newsletter.adminList", () => {
  it("allows admin to list all subscribers", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.newsletter.adminList({ search: undefined });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });

  it("allows admin to search subscribers", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.newsletter.adminList({ search: "alice" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.newsletter.adminList({ search: undefined })).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("newsletter.adminStats", () => {
  it("allows admin to get subscriber stats", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const stats = await caller.newsletter.adminStats();
    expect(stats).toMatchObject({ total: 2, active: 1, inactive: 1, thisMonth: 1 });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.newsletter.adminStats()).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("newsletter.adminDeactivate", () => {
  it("allows admin to deactivate a subscriber", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.newsletter.adminDeactivate({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.newsletter.adminDeactivate({ id: 1 })).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("newsletter.adminReactivate", () => {
  it("allows admin to reactivate a subscriber", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.newsletter.adminReactivate({ id: 2 });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.newsletter.adminReactivate({ id: 2 })).rejects.toThrow("You do not have required permission (10002)");
  });
});

// ── Admin Contact tests ───────────────────────────────────────────────────────

describe("contact.adminList", () => {
  it("allows admin to list all contact submissions", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.contact.adminList({ search: undefined });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toMatchObject({ name: "Jane Doe", email: "jane@example.com" });
  });

  it("allows admin to search contact submissions", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.contact.adminList({ search: "speaking" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.contact.adminList({ search: undefined })).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("contact.adminStats", () => {
  it("allows admin to get contact submission stats", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const stats = await caller.contact.adminStats();
    expect(stats).toMatchObject({ total: 5, thisWeek: 2, thisMonth: 4 });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.contact.adminStats()).rejects.toThrow("You do not have required permission (10002)");
  });
});

describe("contact.adminDelete", () => {
  it("allows admin to delete a contact submission", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.contact.adminDelete({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAdminCtx();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);
    await expect(caller.contact.adminDelete({ id: 1 })).rejects.toThrow("You do not have required permission (10002)");
  });
});
