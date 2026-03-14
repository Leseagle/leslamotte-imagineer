import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  listPublishedPosts: vi.fn().mockResolvedValue([]),
  getPostById: vi.fn().mockResolvedValue(null),
  createPost: vi.fn().mockResolvedValue(undefined),
  listAllPosts: vi.fn().mockResolvedValue([]),
  updatePost: vi.fn().mockResolvedValue(undefined),
  deletePost: vi.fn().mockResolvedValue(undefined),
  togglePostPublished: vi.fn().mockResolvedValue(undefined),
  saveContactSubmission: vi.fn().mockResolvedValue(undefined),
  listContactSubmissions: vi.fn().mockResolvedValue([]),
  listAllContactSubmissions: vi.fn().mockResolvedValue([]),
  getContactStats: vi.fn().mockResolvedValue({ total: 0, thisWeek: 0, thisMonth: 0 }),
  deleteContactSubmission: vi.fn().mockResolvedValue(undefined),
  subscribeToNewsletter: vi.fn().mockResolvedValue({ isNew: true }),
  listNewsletterSubscribers: vi.fn().mockResolvedValue([]),
  listAllSubscribers: vi.fn().mockResolvedValue([]),
  getSubscriberStats: vi.fn().mockResolvedValue({ total: 0, active: 0, inactive: 0, thisMonth: 0 }),
  deactivateSubscriber: vi.fn().mockResolvedValue(undefined),
  reactivateSubscriber: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
  saveFilmInquiry: vi.fn().mockResolvedValue(undefined),
  listAllFilmInquiries: vi.fn().mockResolvedValue([
    {
      id: 1,
      firstName: "Jane",
      lastName: "Smith",
      company: "Acme Films",
      email: "jane@acmefilms.com",
      website: "https://acmefilms.com",
      message: "We are interested in adapting your book.",
      createdAt: new Date(),
    },
  ]),
  getFilmInquiryStats: vi.fn().mockResolvedValue({ total: 1, thisWeek: 1, thisMonth: 1 }),
  deleteFilmInquiry: vi.fn().mockResolvedValue(undefined),
  toggleFilmInquiryPriority: vi.fn().mockResolvedValue(undefined),
  updateFilmInquiryNotes: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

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
      email: "les@leslamotte.com",
      name: "Les LaMotte",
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

function createUserCtx(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "regular-user",
      email: "visitor@example.com",
      name: "Visitor",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ── filmInquiry.submit ────────────────────────────────────────────────────────

describe("filmInquiry.submit", () => {
  it("saves a valid film inquiry to the database", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.filmInquiry.submit({
      firstName: "Jane",
      lastName: "Smith",
      company: "Paramount Pictures",
      email: "jane@paramount.com",
      website: "https://paramount.com",
      message: "I am interested in adapting Imagineer Your Future.",
    });
    expect(result).toEqual({ success: true });
  });

  it("accepts productionTypes array with valid enum values", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.filmInquiry.submit({
      firstName: "Jane",
      lastName: "Smith",
      email: "jane@paramount.com",
      productionTypes: ["Narrative Feature", "Limited Series"],
    });
    expect(result).toEqual({ success: true });
  });

  it("rejects invalid productionTypes enum values", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.submit({
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@paramount.com",
        productionTypes: ["Short Film" as "Narrative Feature"],
      })
    ).rejects.toThrow();
  });

  it("accepts a minimal inquiry (only required fields)", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.filmInquiry.submit({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
    });
    expect(result).toEqual({ success: true });
  });

  it("rejects when firstName is missing", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.submit({
        firstName: "",
        lastName: "Smith",
        email: "jane@example.com",
      })
    ).rejects.toThrow();
  });

  it("rejects when lastName is missing", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.submit({
        firstName: "Jane",
        lastName: "",
        email: "jane@example.com",
      })
    ).rejects.toThrow();
  });

  it("rejects an invalid email", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.submit({
        firstName: "Jane",
        lastName: "Smith",
        email: "not-an-email",
      })
    ).rejects.toThrow();
  });
});

// ── filmInquiry.adminList ─────────────────────────────────────────────────────

describe("filmInquiry.adminList", () => {
  it("allows admin to list inquiries", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminList({});
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("email");
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.filmInquiry.adminList({})).rejects.toThrow();
  });

  it("rejects unauthenticated requests", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.filmInquiry.adminList({})).rejects.toThrow();
  });
});

// ── filmInquiry.adminStats ────────────────────────────────────────────────────

describe("filmInquiry.adminStats", () => {
  it("returns stats for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const stats = await caller.filmInquiry.adminStats();
    expect(stats).toHaveProperty("total");
    expect(stats).toHaveProperty("thisMonth");
    expect(stats).toHaveProperty("thisWeek");
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.filmInquiry.adminStats()).rejects.toThrow();
  });
});

// ── filmInquiry.adminDelete ───────────────────────────────────────────────────

describe("filmInquiry.adminDelete", () => {
  it("allows admin to delete an inquiry", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminDelete({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.filmInquiry.adminDelete({ id: 1 })).rejects.toThrow();
  });
});

// ── filmInquiry.adminTogglePriority ───────────────────────────────────────────

describe("filmInquiry.adminTogglePriority", () => {
  it("allows admin to mark an inquiry as priority", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminTogglePriority({ id: 1, priority: true });
    expect(result).toEqual({ success: true });
  });

  it("allows admin to remove priority from an inquiry", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminTogglePriority({ id: 1, priority: false });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createUserCtx());
    await expect(
      caller.filmInquiry.adminTogglePriority({ id: 1, priority: true })
    ).rejects.toThrow();
  });

  it("rejects unauthenticated requests", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.adminTogglePriority({ id: 1, priority: true })
    ).rejects.toThrow();
  });
});

// ── filmInquiry.adminSaveNotes ─────────────────────────────────────────────

describe("filmInquiry.adminSaveNotes", () => {
  it("allows admin to save notes on an inquiry", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminSaveNotes({
      id: 1,
      notes: "Spoke with Jane on 3/14. She is interested in the rights for Imagineer. Follow up next week.",
    });
    expect(result).toEqual({ success: true });
  });

  it("allows admin to clear notes by saving empty string", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.filmInquiry.adminSaveNotes({ id: 1, notes: "" });
    expect(result).toEqual({ success: true });
  });

  it("rejects notes exceeding 10000 characters", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    await expect(
      caller.filmInquiry.adminSaveNotes({ id: 1, notes: "x".repeat(10001) })
    ).rejects.toThrow();
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createUserCtx());
    await expect(
      caller.filmInquiry.adminSaveNotes({ id: 1, notes: "Some notes" })
    ).rejects.toThrow();
  });

  it("rejects unauthenticated requests", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(
      caller.filmInquiry.adminSaveNotes({ id: 1, notes: "Some notes" })
    ).rejects.toThrow();
  });
});
