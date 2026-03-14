import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import Stripe from "stripe";
import { streamReceiptPdf } from "../receiptPdf";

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
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // ── Health Check (for Railway and other hosting platforms) ────────────────
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── Stripe Webhook ─────────────────────────────────────────────────────────
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    let event: import("stripe").Stripe.Event;
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" });
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      console.error("[Webhook] Signature verification failed:", err);
      res.status(400).send("Webhook signature verification failed");
      return;
    }
    // Test event passthrough
    if (event.id.startsWith("evt_test_")) {
      console.log("[Webhook] Test event detected, returning verification response");
      res.json({ verified: true });
      return;
    }
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as import("stripe").Stripe.Checkout.Session;
      try {
        const { saveOrder } = await import("../db");
        const stripe2 = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" });
        const fullSession = await stripe2.checkout.sessions.retrieve(session.id, {
          expand: ["line_items", "line_items.data.price.product", "payment_intent"],
        });
        const lineItem = fullSession.line_items?.data?.[0];
        const product = lineItem?.price?.product;
        const productName = typeof product === "object" && product !== null
          ? (product as import("stripe").Stripe.Product).name
          : lineItem?.description ?? "Unknown Product";
        const productId = typeof product === "object" && product !== null
          ? (product as import("stripe").Stripe.Product).id
          : "unknown";
        const paymentIntent = fullSession.payment_intent as import("stripe").Stripe.PaymentIntent | null;
        const charge = paymentIntent?.latest_charge;
        const paymentMethodDetails = typeof charge === "object" && charge !== null
          ? (charge as import("stripe").Stripe.Charge).payment_method_details
          : null;
        const userIdRaw = fullSession.metadata?.user_id;
        await saveOrder({
          stripeSessionId: fullSession.id,
          userId: userIdRaw ? parseInt(userIdRaw) : null,
          customerEmail: fullSession.customer_email ?? fullSession.customer_details?.email ?? "",
          customerName: fullSession.customer_details?.name ?? fullSession.metadata?.customer_name ?? null,
          productId,
          productName,
          quantity: lineItem?.quantity ?? 1,
          amountTotal: fullSession.amount_total ?? 0,
          currency: fullSession.currency ?? "usd",
          paymentStatus: fullSession.payment_status ?? "paid",
          cardBrand: paymentMethodDetails?.card?.brand ?? null,
          cardLast4: paymentMethodDetails?.card?.last4 ?? null,
        });
        console.log(`[Webhook] Order saved for session ${fullSession.id}`);
      } catch (err) {
        console.error("[Webhook] Failed to save order:", err);
      }
    }
    res.json({ received: true });
  });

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
