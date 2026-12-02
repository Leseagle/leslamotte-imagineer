import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerDecapAuthRoutes } from "./decapAuth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { registerStorageProxy } from "./storageProxy";
import Stripe from "stripe";
import { streamReceiptPdf } from "../receiptPdf";
import { storagePut, storageReadBuffer, resolveLocalStoragePath } from "../storage";
import { sdk } from "./sdk";
import { ensureDatabaseTables } from "../dbInit";
import { buildPodcastRssXml, listPublishedPodcastEpisodes } from "../podcastService";
import {
  getStripeClient,
  getMusicOrderBySessionId,
  markMusicOrderPaid,
  getRawTrackForDownload,
  type OrderSummaryItem,
} from "../musicStoreService";
import multer from "multer";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".flac": "audio/flac",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".m4v": "video/x-m4v",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
};

async function startServer() {
  // Production readiness startup check for critical and optional secrets
  if (process.env.NODE_ENV === "production") {
    if (!(process.env.JWT_SECRET ?? "").trim()) {
      throw new Error(
        "[Startup] Fatal: JWT_SECRET environment variable is required in production."
      );
    }
    const recommendedEnvVars = [
      "DATABASE_URL",
      "ADMIN_EMAILS",
      "ADMIN_PASSWORD",
      "PRIVATE_CONTACTS_TOKEN",
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "RESEND_API_KEY",
      "DECAP_GITHUB_CLIENT_ID",
      "DECAP_GITHUB_CLIENT_SECRET",
    ];
    const missingRecommended = recommendedEnvVars.filter(
      (name) => !(process.env[name] ?? "").trim()
    );
    if (missingRecommended.length > 0) {
      console.warn(
        `[Startup] Optional/admin production environment variables not yet set: ${missingRecommended.join(", ")}`
      );
    }
  }

  // Auto-initialize MySQL tables (including music_albums, music_tracks, music_orders) on boot
  ensureDatabaseTables().catch((err) => {
    console.warn("[Startup] Database init deferred:", err);
  });

  const app = express();
  const server = createServer(app);
  // Trust only the immediate reverse proxy hop (Hostinger) so req.ip cannot be spoofed via X-Forwarded-For
  app.set("trust proxy", 1);

  // ── Standard Security Headers ────────────────────────────────────────────
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    const proto = (req.headers["x-forwarded-proto"] || req.protocol || "").toString().split(",")[0].trim().toLowerCase();
    if (proto === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  // ── Canonical SSL + Apex Redirect (www.leslamotte.com & http:// -> https://leslamotte.com) ──
  app.use((req, res, next) => {
    const rawHost = (req.headers["x-forwarded-host"] || req.headers.host || "")
      .toString()
      .split(",")[0]
      .trim()
      .toLowerCase();
    const hostWithoutPort = rawHost.replace(/:\d+$/, "");
    const rawProto = (req.headers["x-forwarded-proto"] || req.protocol || "")
      .toString()
      .split(",")[0]
      .trim()
      .toLowerCase();

    if (hostWithoutPort === "www.leslamotte.com") {
      res.redirect(301, `https://leslamotte.com${req.originalUrl}`);
      return;
    }
    if (hostWithoutPort === "leslamotte.com" && rawProto === "http") {
      res.redirect(301, `https://leslamotte.com${req.originalUrl}`);
      return;
    }
    // Canonicalize uppercase SPA paths (e.g. /Contact -> /contact) and /about -> /
    const [pathname, query] = req.originalUrl.split("?");
    const skipCaseNormalization =
      pathname.startsWith("/api/") ||
      pathname.startsWith("/assets/") ||
      pathname.startsWith("/manus-storage/") ||
      pathname.startsWith("/proposals/") ||
      /\.[a-z0-9]+$/i.test(pathname);
    if (!skipCaseNormalization) {
      if (pathname.toLowerCase() === "/about") {
        res.redirect(301, "/");
        return;
      }
      if (pathname !== pathname.toLowerCase()) {
        res.redirect(301, `${pathname.toLowerCase()}${query ? `?${query}` : ""}`);
        return;
      }
    }
    next();
  });

  // ── Stripe Webhook (MUST be mounted BEFORE express.json for raw signature verification) ──
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req, res) => {
      try {
        const stripe = getStripeClient();
        if (!stripe) {
          res.status(200).json({ received: true, mode: "demo" });
          return;
        }
        const sig = req.headers["stripe-signature"];
        const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET ?? "").trim();
        if (!webhookSecret) {
          console.warn("[Stripe Webhook] Rejected: STRIPE_WEBHOOK_SECRET is not configured.");
          res.status(503).json({ error: "Webhook signature verification is not configured" });
          return;
        }
        if (typeof sig !== "string" || !sig.trim()) {
          res.status(400).json({ error: "Missing stripe-signature header" });
          return;
        }
        const event: Stripe.Event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);

        if (event.type === "checkout.session.completed") {
          const session = event.data.object as Stripe.Checkout.Session;
          if (session.payment_status === "paid") {
            await markMusicOrderPaid(session.id, {
              customerEmail: session.customer_email ?? session.customer_details?.email ?? null,
              customerName: session.customer_details?.name ?? null,
              amountTotal: session.amount_total ?? undefined,
            });
          }
        }
        res.json({ received: true });
      } catch (err) {
        console.error("[Stripe Webhook] Error:", err);
        res.status(400).json({ error: "Webhook error" });
      }
    }
  );

  // Configure standard JSON/form body limits (file uploads use dedicated admin multer endpoints)
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ limit: "2mb", extended: true }));
  registerStorageProxy(app);
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Decap CMS GitHub OAuth endpoints under /api/decap/*
  registerDecapAuthRoutes(app);
  // Ensure /decap (without trailing slash) redirects cleanly to /decap/ so config.yml resolves reliably
  app.use((req, res, next) => {
    if (req.method === "GET" && req.path === "/decap") {
      res.redirect(301, "/decap/");
      return;
    }
    next();
  });

  // ── Public Local Uploads (STRICT allowlist: music-public/ & media-kit/ ONLY — NEVER music-private) ──
  app.get("/api/uploads/*", (req, res) => {
    try {
      const rawParam = (req.params as Record<string, string>)[0] || "";
      const decoded = decodeURIComponent(rawParam);
      if (decoded.includes("\0")) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
      const relKey = decoded.replace(/\\/g, "/").replace(/^\/+/, "");
      const isAllowedPublicPrefix =
        relKey.startsWith("music-public/") ||
        relKey.startsWith("media-kit/") ||
        relKey.startsWith("podcast/");
      if (!relKey || !isAllowedPublicPrefix || relKey.includes("..") || relKey.includes("music-private/")) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
      const fullPath = resolveLocalStoragePath(relKey);
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({ error: "File not found" });
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
      const stat = fs.statSync(fullPath);
      const fileSize = stat.size;
      const rangeHeader = req.headers.range;

      res.setHeader("Content-Type", contentType);
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Cache-Control", "public, max-age=3600");

      if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader)) {
        const [startStr, endStr] = rangeHeader.replace(/^bytes=/, "").split("-");
        const start = startStr ? parseInt(startStr, 10) : 0;
        const end = endStr ? Math.min(parseInt(endStr, 10), fileSize - 1) : fileSize - 1;
        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
          res.status(416).setHeader("Content-Range", `bytes */${fileSize}`).end();
          return;
        }
        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${fileSize}`);
        res.setHeader("Content-Length", String(end - start + 1));
        fs.createReadStream(fullPath, { start, end }).pipe(res);
        return;
      }

      res.setHeader("Content-Length", String(fileSize));
      fs.createReadStream(fullPath).pipe(res);
    } catch {
      res.status(400).json({ error: "Invalid file path" });
    }
  });

  // ── Protected Music Download (requires valid paid order downloadToken) ──
  app.get("/api/music/download/:token/:trackId", async (req, res) => {
    try {
      const { token, trackId } = req.params;
      const numericTrackId = Number(trackId);
      if (!token || !Number.isInteger(numericTrackId) || numericTrackId <= 0) {
        res.status(400).json({ error: "Invalid download request" });
        return;
      }
      const access = await getRawTrackForDownload(token, numericTrackId);
      if (!access) {
        res.status(403).json({ error: "Download link is invalid or payment not verified." });
        return;
      }
      const { track } = access;
      if (!track.audioFileKey) {
        res.status(404).json({
          error: `The audio file for "${track.title}" has not been uploaded yet. Please upload it in Admin → Music Store.`,
        });
        return;
      }
      const buffer = await storageReadBuffer(track.audioFileKey);
      if (!buffer) {
        res.status(404).json({ error: "Audio file not found in storage." });
        return;
      }
      const safeFileName = (track.audioFileName || `${track.slug}.mp3`).replace(/["\r\n]/g, "");
      res.setHeader("Content-Type", track.audioMimeType || "audio/mpeg");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
      res.setHeader("Content-Length", String(buffer.length));
      res.send(buffer);
    } catch (err) {
      console.error("[Music Download] Error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to download track" });
      }
    }
  });

  // ── Admin Music File Upload (full audio -> protected music-private; preview/cover -> public) ──
  const musicUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 }, // up to 100MB for WAV/FLAC masters
  });
  app.post("/api/music/upload", musicUpload.single("file"), async (req: any, res: any) => {
    try {
      const user = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.role !== "admin") {
        res.status(401).json({ error: "Admin authentication required" });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: "No file provided" });
        return;
      }
      const kind = String(req.body?.kind || "audio");
      const allowedAudio = [
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/x-wav",
        "audio/wave",
        "audio/mp4",
        "audio/x-m4a",
        "audio/aac",
        "audio/flac",
        "audio/ogg",
        "application/octet-stream",
      ];
      const allowedImages = ["image/jpeg", "image/png", "image/webp", "image/gif"];

      if (kind === "cover") {
        if (!allowedImages.includes(req.file.mimetype)) {
          res.status(400).json({ error: "Cover art must be JPG, PNG, WebP, or GIF" });
          return;
        }
      } else {
        if (!allowedAudio.includes(req.file.mimetype)) {
          res.status(400).json({ error: "Audio file must be MP3, WAV, M4A, FLAC, or OGG" });
          return;
        }
      }

      const suffix = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      const ext = (req.file.originalname.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
      const prefix =
        kind === "cover"
          ? "music-public/covers"
          : kind === "preview"
          ? "music-public/previews"
          : "music-private/tracks";
      const key = `${prefix}/${suffix}.${ext}`;
      const { url } = await storagePut(key, req.file.buffer, req.file.mimetype);
      res.json({
        key,
        url,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
      });
    } catch (err) {
      console.error("[Music Upload]", err);
      res.status(500).json({ error: "Music file upload failed" });
    }
  });

  // ── PDF Receipt download (supports real Stripe AND temporary cs_demo_ test orders) ──
  app.get("/api/receipt/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      if (!sessionId || !sessionId.startsWith("cs_")) {
        res.status(400).json({ error: "Invalid session ID" });
        return;
      }

      if (sessionId.startsWith("cs_demo_")) {
        const order = await getMusicOrderBySessionId(sessionId);
        if (!order || order.paymentStatus !== "paid") {
          res.status(402).json({ error: "Test payment not completed" });
          return;
        }
        let items: OrderSummaryItem[] = [];
        try {
          items = JSON.parse(order.itemsSummaryJson || "[]");
        } catch {
          items = [];
        }
        streamReceiptPdf(
          {
            sessionId: order.sessionId,
            customerName: order.customerName ?? "Test Customer",
            customerEmail: order.customerEmail ?? "test@example.com",
            amountTotal: order.amountTotal,
            currency: order.currency,
            createdAt: new Date(order.createdAt).getTime(),
            lineItems: items.map((item) => ({
              name: `[TEST MODE] ${item.name}`,
              quantity: item.quantity,
              amountTotal: item.amountTotal,
              currency: item.currency,
            })),
            cardBrand: "visa",
            cardLast4: "4242",
          },
          res
        );
        return;
      }

      const stripe = getStripeClient();
      if (!stripe) {
        res.status(503).json({ error: "Live Stripe configuration is required to retrieve receipts." });
        return;
      }
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ["line_items", "line_items.data.price.product", "payment_intent"],
      });
      if (session.payment_status !== "paid") {
        res.status(402).json({ error: "Payment not completed" });
        return;
      }
      const lineItems = session.line_items?.data ?? [];
      const paymentIntent = session.payment_intent as import("stripe").Stripe.PaymentIntent | null;
      const charge = paymentIntent?.latest_charge;
      const paymentMethodDetails = typeof charge === "object" && charge !== null
        ? (charge as import("stripe").Stripe.Charge).payment_method_details
        : null;
      streamReceiptPdf({
        sessionId: session.id,
        customerName: session.customer_details?.name ?? "",
        customerEmail: session.customer_email ?? session.customer_details?.email ?? "",
        amountTotal: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        createdAt: session.created * 1000,
        lineItems: lineItems.map((item) => ({
          name: item.description ?? (typeof item.price?.product === "object" ? (item.price?.product as import("stripe").Stripe.Product).name : "") ?? "",
          quantity: item.quantity ?? 1,
          amountTotal: item.amount_total ?? 0,
          currency: item.currency ?? "usd",
        })),
        cardBrand: paymentMethodDetails?.card?.brand ?? null,
        cardLast4: paymentMethodDetails?.card?.last4 ?? null,
      }, res);
    } catch (err) {
      console.error("[Receipt] Error generating PDF:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to generate receipt" });
      }
    }
  });

  // ── Media Kit file upload (admin only) ──────────────────────────────────
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
  app.post("/api/media-kit/upload", upload.single("file"), async (req: any, res: any) => {
    try {
      const user = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.role !== "admin") {
        res.status(401).json({ error: "Admin authentication required" });
        return;
      }
      if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }
      const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(req.file.mimetype)) { res.status(400).json({ error: "File must be PDF, Word document, or image" }); return; }
      const suffix = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      const ext = req.file.originalname.split(".").pop() ?? "bin";
      const key = `media-kit/${suffix}.${ext}`;
      const { url } = await storagePut(key, req.file.buffer, req.file.mimetype);
      res.json({ url, key, fileType: req.file.mimetype, originalName: req.file.originalname });
    } catch (err) {
      console.error("[MediaKit Upload]", err);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // ── Podcast RSS Feed (Apple Podcasts / Spotify / RSS 2.0 + iTunes) ──────
  app.get("/api/podcast/rss.xml", async (req, res) => {
    try {
      const episodes = await listPublishedPodcastEpisodes();
      const rawHost = (req.headers["x-forwarded-host"] || req.headers.host || "leslamotte.com")
        .toString()
        .split(",")[0]
        .trim()
        .toLowerCase();
      const rawProto = (req.headers["x-forwarded-proto"] || req.protocol || "https")
        .toString()
        .split(",")[0]
        .trim()
        .toLowerCase();
      const origin =
        rawHost === "leslamotte.com" || rawHost === "www.leslamotte.com"
          ? "https://leslamotte.com"
          : `${rawProto === "http" ? "http" : "https"}://${rawHost}`;
      const xml = buildPodcastRssXml(episodes, origin);
      res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=300");
      res.status(200).send(xml);
    } catch (err) {
      console.error("[Podcast RSS] Failed to build feed:", err);
      res.status(500).type("text/plain").send("Failed to generate podcast RSS feed");
    }
  });

  // ── Podcast Audio, MP4 Video & Cover Upload (admin only, up to 500 MB) ──
  const podcastUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 500 * 1024 * 1024 },
  });
  app.post("/api/podcast/upload", podcastUpload.single("file"), async (req: any, res: any) => {
    try {
      const user = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.role !== "admin") {
        res.status(401).json({ error: "Admin authentication required" });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: "No file provided" });
        return;
      }
      const allowedAudio = [
        "audio/mpeg",
        "audio/mp3",
        "audio/mp4",
        "audio/x-m4a",
        "audio/wav",
        "audio/x-wav",
        "audio/ogg",
        "audio/aac",
        "audio/flac",
      ];
      const allowedVideo = [
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-m4v",
      ];
      const allowedImages = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      const kind =
        req.body?.kind === "cover"
          ? "cover"
          : req.body?.kind === "video"
            ? "video"
            : "audio";
      const allowed =
        kind === "cover" ? allowedImages : kind === "video" ? allowedVideo : allowedAudio;
      if (!allowed.includes(req.file.mimetype)) {
        res.status(400).json({
          error:
            kind === "cover"
              ? "Cover art must be JPG, PNG, WebP, or GIF"
              : kind === "video"
                ? "Podcast video must be MP4, MOV, M4V, or WebM"
                : "Podcast audio must be MP3, M4A, WAV, OGG, AAC, or FLAC",
        });
        return;
      }
      const suffix = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      const defaultExt = kind === "cover" ? "jpg" : kind === "video" ? "mp4" : "mp3";
      const rawExt = (req.file.originalname.split(".").pop() || defaultExt)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const ext = rawExt || defaultExt;
      const key = `podcast/${kind}/${suffix}.${ext}`;
      const { url } = await storagePut(key, req.file.buffer, req.file.mimetype);
      res.json({
        url,
        key,
        sizeBytes: req.file.size,
        mimeType: req.file.mimetype,
        originalName: req.file.originalname,
      });
    } catch (err) {
      console.error("[Podcast Upload]", err);
      res.status(500).json({ error: "Podcast file upload failed" });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000", 10);
  const port =
    process.env.NODE_ENV === "production"
      ? preferredPort
      : await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
