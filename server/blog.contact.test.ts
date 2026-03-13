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
  subscribeToNewsletter: vi.fn().mockResolvedValue({ isNew: true }),
  listNewsletterSubscribers: vi.fn().mockResolvedValue([]),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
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
    await expect(caller.contact.listSubmissions()).rejects.toThrow("Unauthorized");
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
    await expect(caller.newsletter.listSubscribers()).rejects.toThrow("Unauthorized");
  });
});
