import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { registerStorageProxy } from "./storageProxy";
import Stripe from "stripe";
import { streamReceiptPdf } from "../receiptPdf";
import { storagePut } from "../storage";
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

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // ── PDF Receipt download ──────────────────────────────────────────────────
  app.get("/api/receipt/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      if (!sessionId || !sessionId.startsWith("cs_")) {
        res.status(400).json({ error: "Invalid session ID" });
        return;
      }
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" });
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
  // ── Media Kit file upload ─────────────────────────────────────────────────
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
  app.post("/api/media-kit/upload", upload.single("file"), async (req: any, res: any) => {
    try {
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

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
