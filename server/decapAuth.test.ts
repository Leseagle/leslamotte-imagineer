import express from "express";
import { afterEach, describe, expect, it } from "vitest";
import { registerDecapAuthRoutes } from "./_core/decapAuth";

async function startTestApp() {
  const app = express();
  registerDecapAuthRoutes(app);
  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe("Decap CMS GitHub OAuth routes", () => {
  const originalClientId = process.env.DECAP_GITHUB_CLIENT_ID;
  const originalClientSecret = process.env.DECAP_GITHUB_CLIENT_SECRET;

  afterEach(() => {
    if (originalClientId === undefined) delete process.env.DECAP_GITHUB_CLIENT_ID;
    else process.env.DECAP_GITHUB_CLIENT_ID = originalClientId;

    if (originalClientSecret === undefined) delete process.env.DECAP_GITHUB_CLIENT_SECRET;
    else process.env.DECAP_GITHUB_CLIENT_SECRET = originalClientSecret;
  });

  it("reports configured=false when GitHub OAuth env vars are not set", async () => {
    delete process.env.DECAP_GITHUB_CLIENT_ID;
    delete process.env.DECAP_GITHUB_CLIENT_SECRET;
    const srv = await startTestApp();
    try {
      const res = await fetch(`${srv.baseUrl}/api/decap/status`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.configured).toBe(false);
      expect(data.repo).toBe("Leseagle/leslamotte-imagineer");
      expect(data.cmsUrl).toBe("/decap/");
    } finally {
      await srv.close();
    }
  });

  it("returns setup instructions on /api/decap/auth when unconfigured", async () => {
    delete process.env.DECAP_GITHUB_CLIENT_ID;
    delete process.env.DECAP_GITHUB_CLIENT_SECRET;
    const srv = await startTestApp();
    try {
      const res = await fetch(`${srv.baseUrl}/api/decap/auth`, { redirect: "manual" });
      expect(res.status).toBe(503);
      const html = await res.text();
      expect(html).toContain("DECAP_GITHUB_CLIENT_ID");
      expect(html).toContain("/api/decap/callback");
    } finally {
      await srv.close();
    }
  });

  it("redirects to GitHub OAuth with CSRF state cookie when configured", async () => {
    process.env.DECAP_GITHUB_CLIENT_ID = "test-client-id";
    process.env.DECAP_GITHUB_CLIENT_SECRET = "test-client-secret";
    const srv = await startTestApp();
    try {
      const res = await fetch(`${srv.baseUrl}/api/decap/auth`, { redirect: "manual" });
      expect(res.status).toBe(302);
      const location = res.headers.get("location") || "";
      expect(location).toContain("https://github.com/login/oauth/authorize");
      expect(location).toContain("client_id=test-client-id");
      expect(location).toContain("scope=repo");
      expect(res.headers.get("set-cookie") || "").toContain("decap_oauth_state=");
    } finally {
      await srv.close();
    }
  });

  it("rejects /api/decap/callback when CSRF state is missing or mismatched", async () => {
    process.env.DECAP_GITHUB_CLIENT_ID = "test-client-id";
    process.env.DECAP_GITHUB_CLIENT_SECRET = "test-client-secret";
    const srv = await startTestApp();
    try {
      const res = await fetch(`${srv.baseUrl}/api/decap/callback?code=abc&state=wrong`);
      expect(res.status).toBe(400);
      const html = await res.text();
      expect(html).toContain("authorization:github:error:");
    } finally {
      await srv.close();
    }
  });
});
