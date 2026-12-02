import crypto from "crypto";
import type { Express, Request, Response } from "express";

const DECAP_STATE_COOKIE = "decap_oauth_state";
const DECAP_REPO = "Leseagle/leslamotte-imagineer";
const DECAP_BRANCH = "main";
const DEFAULT_SITE_URL = "https://leslamotte.com";

function getSiteOrigin(req: Request): string {
  const rawHost = (req.headers["x-forwarded-host"] || req.headers.host || "")
    .toString()
    .split(",")[0]
    .trim()
    .toLowerCase();
  const rawProto = (req.headers["x-forwarded-proto"] || req.protocol || "https")
    .toString()
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (!rawHost) return DEFAULT_SITE_URL;
  if (rawHost === "leslamotte.com" || rawHost === "www.leslamotte.com") {
    return DEFAULT_SITE_URL;
  }
  const proto = rawProto === "http" ? "http" : "https";
  return `${proto}://${rawHost}`;
}

function readCookie(req: Request, name: string): string {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return "";
}

function safeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function renderPopupMessageHtml(status: "success" | "error", payload: unknown): string {
  const messagePrefix = `authorization:github:${status}:`;
  const serializedPayload = safeJsonForInlineScript(payload);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Decap CMS — GitHub Sign-In</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0c0b09; color: #f5f0e6; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; text-align: center; }
    .box { max-width: 440px; border: 1px solid rgba(212,168,67,0.35); background: #161410; border-radius: 12px; padding: 28px; }
    h1 { font-size: 18px; color: #d4a843; margin: 0 0 10px; }
    p { font-size: 14px; color: #c7bfae; line-height: 1.5; margin: 0; }
  </style>
</head>
<body>
  <div class="box">
    <h1>${status === "success" ? "GitHub Connected" : "GitHub Sign-In Error"}</h1>
    <p>${status === "success" ? "Returning you to Decap CMS…" : "Please close this window and try again."}</p>
  </div>
  <script>
    (function () {
      var targetOrigin = window.location.origin;
      var msg = ${safeJsonForInlineScript(messagePrefix)} + JSON.stringify(${serializedPayload});
      function receiveMessage(event) {
        if (event.origin !== targetOrigin) return;
        window.removeEventListener("message", receiveMessage, false);
        if (window.opener) {
          window.opener.postMessage(msg, event.origin);
        }
        window.close();
      }
      window.addEventListener("message", receiveMessage, false);
      if (window.opener) {
        window.opener.postMessage("authorizing:github", targetOrigin);
      }
    })();
  </script>
</body>
</html>`;
}

function renderSetupRequiredHtml(callbackUrl: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Decap CMS — Connect GitHub OAuth</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0c0b09; color: #f5f0e6; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; }
    .box { max-width: 560px; border: 1px solid rgba(212,168,67,0.4); background: #161410; border-radius: 12px; padding: 28px; }
    h1 { font-size: 20px; color: #d4a843; margin: 0 0 12px; }
    p, li { font-size: 14px; color: #d6cfc0; line-height: 1.6; }
    code { background: #26221a; color: #f3d27a; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
    ol { padding-left: 20px; margin: 12px 0 18px; }
    a { color: #d4a843; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Finish Connecting Decap CMS to GitHub</h1>
    <p>Decap CMS is installed and wired to <code>${DECAP_REPO}</code>, and just needs your GitHub OAuth App keys in Hostinger:</p>
    <ol>
      <li>Sign in to GitHub as <strong>Leseagle</strong> and open <a href="https://github.com/settings/applications/new" target="_blank" rel="noopener noreferrer">New GitHub OAuth App</a>.</li>
      <li>Set <strong>Homepage URL</strong> to <code>${DEFAULT_SITE_URL}</code> and <strong>Authorization callback URL</strong> to <code>${callbackUrl}</code>.</li>
      <li>Copy the <strong>Client ID</strong> and generate a <strong>Client Secret</strong>.</li>
      <li>Add <code>DECAP_GITHUB_CLIENT_ID</code> and <code>DECAP_GITHUB_CLIENT_SECRET</code> in Hostinger Environment Variables and click <strong>Apply changes</strong>.</li>
    </ol>
    <p>Once saved, close this window and click <strong>Login with GitHub</strong> again.</p>
  </div>
</body>
</html>`;
}

export function getDecapOAuthConfig() {
  const clientId = (process.env.DECAP_GITHUB_CLIENT_ID ?? "").trim();
  const clientSecret = (process.env.DECAP_GITHUB_CLIENT_SECRET ?? "").trim();
  return {
    clientId,
    clientSecret,
    configured: Boolean(clientId && clientSecret),
  };
}

export function registerDecapAuthRoutes(app: Express) {
  app.get("/api/decap/status", (req: Request, res: Response) => {
    const { configured } = getDecapOAuthConfig();
    const origin = getSiteOrigin(req);
    res.json({
      configured,
      repo: DECAP_REPO,
      branch: DECAP_BRANCH,
      cmsUrl: "/decap/",
      callbackUrl: `${origin}/api/decap/callback`,
    });
  });

  app.get("/api/decap/auth", (req: Request, res: Response) => {
    const { clientId, configured } = getDecapOAuthConfig();
    const origin = getSiteOrigin(req);
    const callbackUrl = `${origin}/api/decap/callback`;

    if (!configured) {
      res.status(503).setHeader("Content-Type", "text/html; charset=utf-8").send(renderSetupRequiredHtml(callbackUrl));
      return;
    }

    const state = crypto.randomBytes(24).toString("hex");
    const isHttps = origin.startsWith("https://");
    res.cookie(DECAP_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/api/decap",
      maxAge: 10 * 60 * 1000,
    });

    const scope = typeof req.query.scope === "string" && req.query.scope.trim() ? req.query.scope.trim() : "repo";
    const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", callbackUrl);
    authorizeUrl.searchParams.set("scope", scope);
    authorizeUrl.searchParams.set("state", state);

    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/decap/callback", async (req: Request, res: Response) => {
    const { clientId, clientSecret, configured } = getDecapOAuthConfig();
    const origin = getSiteOrigin(req);
    const callbackUrl = `${origin}/api/decap/callback`;

    res.clearCookie(DECAP_STATE_COOKIE, { path: "/api/decap" });

    if (!configured) {
      res.status(503).setHeader("Content-Type", "text/html; charset=utf-8").send(renderSetupRequiredHtml(callbackUrl));
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code.trim() : "";
    const state = typeof req.query.state === "string" ? req.query.state.trim() : "";
    const expectedState = readCookie(req, DECAP_STATE_COOKIE);

    if (!code || !state || !expectedState || state !== expectedState) {
      res
        .status(400)
        .setHeader("Content-Type", "text/html; charset=utf-8")
        .send(renderPopupMessageHtml("error", { message: "Invalid or expired GitHub OAuth state." }));
      return;
    }

    try {
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: callbackUrl,
        }),
      });

      const data = (await tokenRes.json()) as {
        access_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenRes.ok || !data.access_token) {
        res
          .status(400)
          .setHeader("Content-Type", "text/html; charset=utf-8")
          .send(
            renderPopupMessageHtml("error", {
              message: data.error_description || data.error || "GitHub did not return an access token.",
            })
          );
        return;
      }

      res
        .status(200)
        .setHeader("Content-Type", "text/html; charset=utf-8")
        .send(
          renderPopupMessageHtml("success", {
            token: data.access_token,
            provider: "github",
          })
        );
    } catch (err) {
      console.error("[Decap OAuth] Token exchange failed:", err);
      res
        .status(500)
        .setHeader("Content-Type", "text/html; charset=utf-8")
        .send(renderPopupMessageHtml("error", { message: "GitHub OAuth token exchange failed." }));
    }
  });
}
