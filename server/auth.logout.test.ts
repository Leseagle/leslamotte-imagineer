import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "lax",
      httpOnly: true,
      path: "/",
    });
  });
});

describe("admin auth & private token hardening", () => {
  it("rejects adminLogin when ADMIN_PASSWORD or ADMIN_EMAILS is unset (no hardcoded fallback)", async () => {
    const prevEmails = process.env.ADMIN_EMAILS;
    const prevPass = process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_PASSWORD;
    try {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller({ ...ctx, user: null });
      await expect(
        caller.auth.adminLogin({ email: "les@leslamotte.com", passcode: "leslamotte2026" })
      ).rejects.toThrow(/not configured/i);
    } finally {
      if (prevEmails !== undefined) process.env.ADMIN_EMAILS = prevEmails;
      if (prevPass !== undefined) process.env.ADMIN_PASSWORD = prevPass;
    }
  });

  it("rejects privateContacts.listByToken with legacy hardcoded token when env var is unset", async () => {
    const prevToken = process.env.PRIVATE_CONTACTS_TOKEN;
    delete process.env.PRIVATE_CONTACTS_TOKEN;
    try {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller({ ...ctx, user: null });
      await expect(
        caller.privateContacts.listByToken({ token: "les-private-xk9m-2026" })
      ).rejects.toThrow(/not configured/i);
    } finally {
      if (prevToken !== undefined) process.env.PRIVATE_CONTACTS_TOKEN = prevToken;
    }
  });
});
