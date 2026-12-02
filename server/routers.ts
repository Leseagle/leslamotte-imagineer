import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { STRIPE_PRODUCTS } from "./stripeProducts";
import { COOKIE_NAME, SESSION_TTL_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import {
  getAdminPassword,
  getAllowedAdminEmails,
  getPrivateContactsToken,
  timingSafeEqualStrings,
} from "./_core/env";
import { sdk } from "./_core/sdk";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import {
  listMusicCatalog,
  createMusicAlbum,
  updateMusicAlbum,
  deleteMusicAlbum,
  createMusicTrack,
  bulkCreateMusicTracks,
  updateMusicTrack,
  deleteMusicTrack,
  createMusicCheckout,
  getMusicOrderBySessionId,
  markMusicOrderPaid,
  completeDemoOrder,
  buildDownloadTracksForOrder,
  listMusicOrders,
  getStripeClient,
  getStripeMode,
  type OrderSummaryItem,
} from "./musicStoreService";
import { LES_STRIPE_ACCOUNT_EMAIL } from "./musicCatalogSeed";
import {
  listPublishedPosts,
  getPostById,
  createPost,
  listAllPosts,
  updatePost,
  deletePost,
  togglePostPublished,
  saveContactSubmission,
  listContactSubmissions,
  listAllContactSubmissions,
  getContactStats,
  deleteContactSubmission,
  subscribeToNewsletter,
  listNewsletterSubscribers,
  listAllSubscribers,
  getSubscriberStats,
  deactivateSubscriber,
  reactivateSubscriber,
  hardDeleteSubscriber,
  saveFilmInquiry,
  listAllFilmInquiries,
  getFilmInquiryStats,
  deleteFilmInquiry,
  toggleFilmInquiryPriority,
  updateFilmInquiryNotes,
  listContactTrackers,
  getContactTracker,
  createContactTracker,
  updateContactTracker,
  deleteContactTracker,
  listContactTrackerNotes,
  addContactTrackerNote,
  deleteContactTrackerNote,
  listMediaKitAssets,
  createMediaKitAsset,
  deleteMediaKitAsset,
  getNavSettings,
  bulkUpdateNavSettings,
  saveBusinessProposal,
  listAllBusinessProposals,
  deleteBusinessProposal,
  listPrivateContacts,
  createPrivateContact,
  updatePrivateContact,
  deletePrivateContact,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sendContactNotification, sendFilmInquiryNotification, sendBusinessProposalNotification } from "./email";
import { getEmailPreview, getAllEmailPreviews, sendTestEmail, type EmailPreviewKey } from "./emailPreview";
import { getEmailTemplate, upsertEmailTemplate, deleteEmailTemplate } from "./db";
import {
  listPublishedPodcastEpisodes,
  listAllPodcastEpisodes,
  createPodcastEpisode,
  updatePodcastEpisode,
  deletePodcastEpisode,
  slugifyPodcastTitle,
} from "./podcastService";

// In-memory rate limiter for admin login attempts (max 5 failed tries per 15 min per IP/email)
const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_LOGIN_MAX_ATTEMPTS = 5;
const adminLoginAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: { ip?: string; socket?: { remoteAddress?: string } }): string {
  // Relies on Express `trust proxy = 1` so visitors cannot spoof X-Forwarded-For to bypass rate limits
  return (req.ip || req.socket?.remoteAddress || "unknown").trim();
}

function checkAdminRateLimit(key: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = adminLoginAttempts.get(key);
  if (!entry || now >= entry.resetAt) {
    return { limited: false, retryAfterSec: 0 };
  }
  if (entry.count >= ADMIN_LOGIN_MAX_ATTEMPTS) {
    return { limited: true, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { limited: false, retryAfterSec: 0 };
}

function recordFailedAdminAttempt(key: string) {
  const now = Date.now();
  const entry = adminLoginAttempts.get(key);
  if (!entry || now >= entry.resetAt) {
    adminLoginAttempts.set(key, { count: 1, resetAt: now + ADMIN_LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    adminLogin: publicProcedure
      .input(
        z.object({
          email: z.string().email("Valid admin email required"),
          passcode: z.string().min(1, "Admin passcode is required"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const email = input.email.trim().toLowerCase();
        const clientIp = getClientIp(ctx.req);
        const ipRateKey = `ip:${clientIp}:${email}`;
        const emailRateKey = `email:${email}`;

        const ipRate = checkAdminRateLimit(ipRateKey);
        const emailRate = checkAdminRateLimit(emailRateKey);
        if (ipRate.limited || emailRate.limited) {
          const retrySec = Math.max(ipRate.retryAfterSec, emailRate.retryAfterSec);
          console.warn(`[Auth] Rate-limited adminLogin for ${email} from ${clientIp}`);
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: `Too many failed login attempts. Try again in ${Math.ceil(retrySec / 60)} minute(s).`,
          });
        }

        const allowedAdmins = getAllowedAdminEmails();
        const expectedPasscode = getAdminPassword();
        if (allowedAdmins.length === 0 || !expectedPasscode) {
          console.warn("[Auth] adminLogin blocked: ADMIN_EMAILS or ADMIN_PASSWORD env var is not configured.");
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Admin login is not configured on this server.",
          });
        }

        const emailAllowed = allowedAdmins.includes(email);
        const passcodeMatches = timingSafeEqualStrings(input.passcode.trim(), expectedPasscode);
        if (!emailAllowed || !passcodeMatches) {
          recordFailedAdminAttempt(ipRateKey);
          recordFailedAdminAttempt(emailRateKey);
          console.warn(`[Auth] Failed adminLogin attempt for ${email} from ${clientIp}`);
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid admin credentials.",
          });
        }

        adminLoginAttempts.delete(ipRateKey);
        adminLoginAttempts.delete(emailRateKey);
        const openId = `local-admin:${email}`;
        const displayName = email.split("@")[0] || "Admin";
        const token = await sdk.createSessionToken(openId, {
          name: displayName,
          expiresInMs: SESSION_TTL_MS,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_TTL_MS });
        return {
          success: true,
          user: { email, name: displayName, role: "admin" as const },
        };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // â”€â”€ Blog â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  blog: router({
    listPosts: publicProcedure.query(async () => {
      return listPublishedPosts();
    }),

    getPost: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPostById(input.id);
      }),

    createPost: adminProcedure
      .input(
        z.object({
          title: z.string().min(1),
          slug: z.string().min(1),
          excerpt: z.string().min(1),
          content: z.string().min(1),
          category: z.string().default("General"),
          readMinutes: z.number().default(3),
          published: z.boolean().default(false),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await createPost({ ...input, publishedAt: new Date() });
        return { success: true };
      }),

    // â”€â”€ Admin-only blog procedures â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    adminList: adminProcedure.query(async ({ ctx }) => {
      return listAllPosts();
    }),

    adminGetPost: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return getPostById(input.id);
      }),

    adminUpdate: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().min(1).optional(),
          slug: z.string().min(1).optional(),
          excerpt: z.string().min(1).optional(),
          content: z.string().min(1).optional(),
          category: z.string().optional(),
          readMinutes: z.number().optional(),
          published: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        if (data.published) data.published = true;
        await updatePost(id, data);
        return { success: true };
      }),

    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deletePost(input.id);
        return { success: true };
      }),

    adminTogglePublish: adminProcedure
      .input(z.object({ id: z.number(), published: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await togglePostPublished(input.id, input.published);
        return { success: true };
      }),
  }),

  // â”€â”€ Contact â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          email: z.string().email("Valid email required"),
          subject: z.string().optional(),
          message: z.string().min(10, "Message must be at least 10 characters"),
        })
      )
      .mutation(async ({ input }) => {
        await saveContactSubmission({
          name: input.name,
          email: input.email,
          subject: input.subject ?? null,
          message: input.message,
        });
        // Send email notification to les@leslamotte.com (non-fatal if email service not configured)
        await sendContactNotification({
          name: input.name,
          email: input.email,
          subject: input.subject || "General Inquiry",
          message: input.message,
        }).catch((err) => console.warn("[Contact] Email notification failed:", err));
        // Also notify via optional platform notification (non-fatal)
        await notifyOwner({
          title: `New Contact: ${input.name}`,
          content: `From: ${input.email}\nSubject: ${input.subject || "No subject"}\n\n${input.message}`,
        }).catch((err) => console.warn("[Contact] Owner notification skipped:", err));
        return { success: true };
      }),

    listSubmissions: adminProcedure.query(async ({ ctx }) => {
      return listContactSubmissions();
    }),

    // â”€â”€ Admin-only contact procedures â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    adminList: adminProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        return listAllContactSubmissions(input.search);
      }),

    adminStats: adminProcedure.query(async ({ ctx }) => {
      return getContactStats();
    }),

    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteContactSubmission(input.id);
        return { success: true };
      }),
  }),

  // â”€â”€ Newsletter â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  newsletter: router({
    subscribe: publicProcedure
      .input(
        z.object({
          email: z.string().email("Please enter a valid email address"),
          firstName: z.string().max(100).optional(),
          source: z.string().max(100).optional(),
          marketingConsent: z.boolean().optional().default(false),
        })
      )
      .mutation(async ({ input }) => {
        const { isNew } = await subscribeToNewsletter({
          email: input.email,
          firstName: input.firstName ?? null,
          source: input.source ?? "footer",
          marketingConsent: input.marketingConsent ?? false,
        });
        if (isNew) {
          await notifyOwner({
            title: `New Newsletter Subscriber: ${input.email}`,
            content: `A new subscriber joined the Imagineer List.\n\nEmail: ${input.email}\nFirst Name: ${input.firstName ?? "Not provided"}\nSource: ${input.source ?? "footer"}`,
          });
        }
        return { success: true, isNew };
      }),

    listSubscribers: adminProcedure.query(async ({ ctx }) => {
      return listNewsletterSubscribers();
    }),

    // â”€â”€ Admin-only procedures â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    adminList: adminProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        return listAllSubscribers(input.search);
      }),

    adminStats: adminProcedure.query(async ({ ctx }) => {
      return getSubscriberStats();
    }),

    adminDeactivate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deactivateSubscriber(input.id);
        return { success: true };
      }),

    adminReactivate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await reactivateSubscriber(input.id);
        return { success: true };
      }),

    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await hardDeleteSubscriber(input.id);
        return { success: true };
      }),
  }),

  // â”€â”€ Film Inquiries â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  filmInquiry: router({
    submit: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1, "First name is required"),
          lastName: z.string().min(1, "Last name is required"),
          company: z.string().max(255).optional(),
          email: z.string().email("Valid email required"),
          website: z.string().max(500).optional(),
          message: z.string().max(2000).optional(),
          productionTypes: z.array(
            z.enum(["Narrative Feature", "Limited Series", "Documentary"])
          ).max(3).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const productionTypesStr = input.productionTypes?.length
          ? input.productionTypes.join(",")
          : null;
        await saveFilmInquiry({
          firstName: input.firstName,
          lastName: input.lastName,
          company: input.company ?? null,
          email: input.email,
          website: input.website ?? null,
          message: input.message ?? null,
          productionTypes: productionTypesStr,
        });
        await sendFilmInquiryNotification({
          firstName: input.firstName,
          lastName: input.lastName,
          company: input.company,
          email: input.email,
          website: input.website,
          message: input.message,
          productionTypes: input.productionTypes,
        });
        await notifyOwner({
          title: `New Film Inquiry: ${input.firstName} ${input.lastName}`,
          content: `From: ${input.email}\nCompany: ${input.company ?? "N/A"}\nWebsite: ${input.website ?? "N/A"}\nProduction Types: ${input.productionTypes?.join(", ") ?? "N/A"}\n\n${input.message ?? ""}`,
        });
        return { success: true };
      }),

    adminList: adminProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        return listAllFilmInquiries(input.search);
      }),

    adminStats: adminProcedure.query(async ({ ctx }) => {
      return getFilmInquiryStats();
    }),

    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteFilmInquiry(input.id);
        return { success: true };
      }),

    adminTogglePriority: adminProcedure
      .input(z.object({ id: z.number(), priority: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await toggleFilmInquiryPriority(input.id, input.priority);
        return { success: true };
      }),

    adminSaveNotes: adminProcedure
      .input(z.object({ id: z.number(), notes: z.string().max(10000) }))
      .mutation(async ({ ctx, input }) => {
        await updateFilmInquiryNotes(input.id, input.notes.trim() || null);
        return { success: true };
      }),
  }),

  // â”€â”€ Stripe Checkout â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  shop: router({
    createCheckout: publicProcedure
      .input(z.object({
        productId: z.string(),
        origin: z.string().url(),
        quantity: z.number().int().min(1).max(10).default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const product = STRIPE_PRODUCTS[input.productId];
        if (!product) throw new Error("Product not found");

        const stripe = getStripeClient();
        if (!stripe) {
          throw new Error(
            "Live Stripe checkout is not configured yet. Set STRIPE_SECRET_KEY (sk_live_...) in your hosting environment."
          );
        }

        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          line_items: [{
            price_data: {
              currency: product.currency,
              unit_amount: product.priceInCents,
              product_data: {
                name: product.name,
                description: product.description,
              },
            },
            quantity: input.quantity,
          }],
          customer_email: ctx.user?.email ?? undefined,
          client_reference_id: ctx.user?.id?.toString() ?? undefined,
          metadata: {
            product_id: product.id,
            user_id: ctx.user?.id?.toString() ?? "guest",
            customer_email: ctx.user?.email ?? "guest",
            customer_name: ctx.user?.name ?? "guest",
          },
          allow_promotion_codes: true,
          success_url: `${input.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${input.origin}${product.category === "music" ? "/music-store" : "/shop"}`,
        });

        return { url: session.url! };
      }),

    getOrderSummary: publicProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        // Temporary Stripe Test Sandbox order (cs_demo_...)
        if (input.sessionId.startsWith("cs_demo_")) {
          const order = await getMusicOrderBySessionId(input.sessionId);
          if (!order) throw new Error("Test order not found");
          if (order.paymentStatus !== "paid") {
            throw new Error("Payment not completed");
          }
          let items: OrderSummaryItem[] = [];
          try {
            items = JSON.parse(order.itemsSummaryJson || "[]");
          } catch {
            items = [];
          }
          const downloads = await buildDownloadTracksForOrder(order);
          return {
            sessionId: order.sessionId,
            customerEmail: order.customerEmail ?? "",
            customerName: order.customerName ?? "",
            amountTotal: order.amountTotal,
            currency: order.currency,
            paymentStatus: order.paymentStatus,
            createdAt: new Date(order.createdAt).getTime(),
            productId: order.itemType,
            stripeMode: "demo" as const,
            lineItems: items.map((item) => ({
              name: item.name,
              quantity: item.quantity,
              amountTotal: item.amountTotal,
              currency: item.currency,
            })),
            paymentMethodType: "card",
            cardBrand: "visa",
            cardLast4: "4242",
            downloads,
          };
        }

        const stripe = getStripeClient();
        if (!stripe) {
          throw new Error(
            "Live Stripe checkout is not configured yet. Set STRIPE_SECRET_KEY (sk_live_...) in your hosting environment."
          );
        }
        const session = await stripe.checkout.sessions.retrieve(input.sessionId, {
          expand: ["line_items", "line_items.data.price.product", "payment_intent"],
        });

        if (session.payment_status !== "paid") {
          throw new Error("Payment not completed");
        }

        // Sync music_orders table so downloads unlock immediately even without a webhook
        let downloads: Awaited<ReturnType<typeof buildDownloadTracksForOrder>> = [];
        const existingMusicOrder = await getMusicOrderBySessionId(session.id);
        if (existingMusicOrder) {
          const updated = await markMusicOrderPaid(session.id, {
            customerEmail: session.customer_email ?? session.customer_details?.email ?? null,
            customerName: session.customer_details?.name ?? null,
            amountTotal: session.amount_total ?? undefined,
          });
          if (updated) {
            downloads = await buildDownloadTracksForOrder(updated);
          }
        }

        const lineItems = session.line_items?.data ?? [];
        const paymentIntent = session.payment_intent as import("stripe").Stripe.PaymentIntent | null;
        const charge = paymentIntent?.latest_charge;
        const paymentMethodDetails = typeof charge === "object" && charge !== null
          ? (charge as import("stripe").Stripe.Charge).payment_method_details
          : null;

        return {
          sessionId: session.id,
          customerEmail: session.customer_email ?? session.customer_details?.email ?? "",
          customerName: session.customer_details?.name ?? "",
          amountTotal: session.amount_total ?? 0,
          currency: session.currency ?? "usd",
          paymentStatus: session.payment_status,
          createdAt: session.created * 1000, // convert to ms
          productId: session.metadata?.product_id ?? session.metadata?.item_type ?? "",
          stripeMode: session.livemode ? ("live" as const) : ("test" as const),
          lineItems: lineItems.map((item) => ({
            name: item.description ?? (typeof item.price?.product === "object" ? (item.price?.product as import("stripe").Stripe.Product).name : "") ?? "",
            quantity: item.quantity ?? 1,
            amountTotal: item.amount_total ?? 0,
            currency: item.currency ?? "usd",
          })),
          paymentMethodType: paymentMethodDetails?.type ?? null,
          cardBrand: paymentMethodDetails?.card?.brand ?? null,
          cardLast4: paymentMethodDetails?.card?.last4 ?? null,
          downloads,
        };
      }),

    listProducts: publicProcedure.query(() => {
      return Object.values(STRIPE_PRODUCTS).map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        priceInCents: p.priceInCents,
        currency: p.currency,
        category: p.category,
      }));
    }),
  }),

  // â”€â”€ Music Store (Dynamic Albums + 40+ Individual Songs + Stripe Test Mode) â”€
  music: router({
    listCatalog: publicProcedure.query(async () => {
      return listMusicCatalog({ includeUnpublished: false });
    }),

    createCheckout: publicProcedure
      .input(
        z.object({
          items: z
            .array(
              z.object({
                type: z.enum(["album", "track"]),
                id: z.number().int().positive(),
              })
            )
            .min(1)
            .max(50),
          origin: z.string().url(),
          customerEmail: z.string().email().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createMusicCheckout({
          items: input.items,
          origin: input.origin,
          customerEmail: input.customerEmail ?? ctx.user?.email ?? undefined,
          customerName: ctx.user?.name ?? undefined,
          allowTestSamplePricing: false,
        });
      }),

    getDemoOrder: publicProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        if (!input.sessionId.startsWith("cs_demo_")) {
          throw new Error("Invalid test checkout session.");
        }
        const order = await getMusicOrderBySessionId(input.sessionId);
        if (!order) throw new Error("Test checkout session not found.");
        let items: OrderSummaryItem[] = [];
        try {
          items = JSON.parse(order.itemsSummaryJson || "[]");
        } catch {
          items = [];
        }
        return {
          sessionId: order.sessionId,
          amountTotal: order.amountTotal,
          currency: order.currency,
          paymentStatus: order.paymentStatus,
          customerEmail: order.customerEmail ?? "",
          customerName: order.customerName ?? "",
          items,
          stripeAccountEmail: LES_STRIPE_ACCOUNT_EMAIL,
        };
      }),

    completeDemoOrder: publicProcedure
      .input(
        z.object({
          sessionId: z.string(),
          customerEmail: z.string().email("Please enter a valid email for your receipt & downloads"),
          customerName: z.string().min(1, "Please enter a name"),
        })
      )
      .mutation(async ({ input }) => {
        return completeDemoOrder(input);
      }),

    // â”€â”€ Admin Music Manager Procedures â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    adminListCatalog: adminProcedure.query(async ({ ctx }) => {
      return listMusicCatalog({ includeUnpublished: true });
    }),

    adminCreateAlbum: adminProcedure
      .input(
        z.object({
          title: z.string().min(1, "Album title is required"),
          subtitle: z.string().nullable().optional(),
          year: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          badge: z.string().nullable().optional(),
          badgeColor: z.string().nullable().optional(),
          editionType: z.enum(["original", "redo", "remastered", "deluxe"]).default("original"),
          priceInCents: z.number().int().min(50).nullable().optional(),
          coverImageUrl: z.string().nullable().optional(),
          coverImageKey: z.string().nullable().optional(),
          published: z.boolean().optional(),
          sortOrder: z.number().int().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createMusicAlbum(input);
      }),

    adminUpdateAlbum: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          title: z.string().min(1).optional(),
          subtitle: z.string().nullable().optional(),
          year: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          badge: z.string().nullable().optional(),
          badgeColor: z.string().nullable().optional(),
          editionType: z.enum(["original", "redo", "remastered", "deluxe"]).optional(),
          priceInCents: z.number().int().min(50).nullable().optional(),
          coverImageUrl: z.string().nullable().optional(),
          coverImageKey: z.string().nullable().optional(),
          published: z.boolean().optional(),
          sortOrder: z.number().int().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return updateMusicAlbum(id, data);
      }),

    adminDeleteAlbum: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        return deleteMusicAlbum(input.id);
      }),

    adminCreateTrack: adminProcedure
      .input(
        z.object({
          albumId: z.number().int().positive().nullable().optional(),
          title: z.string().min(1, "Song title is required"),
          trackNumber: z.number().int().min(1).optional(),
          duration: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          priceInCents: z.number().int().min(50).nullable().optional(),
          audioFileKey: z.string().nullable().optional(),
          audioFileName: z.string().nullable().optional(),
          audioMimeType: z.string().nullable().optional(),
          previewFileKey: z.string().nullable().optional(),
          previewUrl: z.string().nullable().optional(),
          isSingle: z.boolean().optional(),
          published: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createMusicTrack(input);
      }),

    adminBulkCreateTracks: adminProcedure
      .input(
        z.object({
          albumId: z.number().int().positive().nullable().optional(),
          titles: z.array(z.string().min(1)).min(1).max(100),
          startingTrackNumber: z.number().int().min(1).optional(),
          priceInCents: z.number().int().min(50).nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return bulkCreateMusicTracks(input);
      }),

    adminUpdateTrack: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          albumId: z.number().int().positive().nullable().optional(),
          title: z.string().min(1).optional(),
          trackNumber: z.number().int().min(1).optional(),
          duration: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          priceInCents: z.number().int().min(50).nullable().optional(),
          audioFileKey: z.string().nullable().optional(),
          audioFileName: z.string().nullable().optional(),
          audioMimeType: z.string().nullable().optional(),
          previewFileKey: z.string().nullable().optional(),
          previewUrl: z.string().nullable().optional(),
          isSingle: z.boolean().optional(),
          published: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return updateMusicTrack(id, data);
      }),

    adminDeleteTrack: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        return deleteMusicTrack(input.id);
      }),

    adminListOrders: adminProcedure.query(async ({ ctx }) => {
      return listMusicOrders();
    }),

    adminCreateTestCheckout: adminProcedure
      .input(
        z.object({
          items: z
            .array(
              z.object({
                type: z.enum(["album", "track"]),
                id: z.number().int().positive(),
              })
            )
            .min(1)
            .max(50),
          origin: z.string().url(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const mode = getStripeMode();
        if (mode === "live") {
          throw new Error("Test sample checkout is disabled in Live Mode.");
        }
        return createMusicCheckout({
          items: input.items,
          origin: input.origin,
          customerEmail: ctx.user.email ?? LES_STRIPE_ACCOUNT_EMAIL,
          customerName: ctx.user.name ?? "Les LaMotte",
          allowTestSamplePricing: true,
        });
      }),
  }),
  contactTracker: router({
    list: adminProcedure.query(async ({ ctx }) => {
      return listContactTrackers();
    }),
    get: adminProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      return getContactTracker(input.id);
    }),
    create: adminProcedure.input(z.object({
      name: z.string().optional(),
      email: z.string().optional(),
      company: z.string().optional(),
      website: z.string().optional(),
      countryOfOrigin: z.string().optional(),
      content: z.string().optional(),
      contentOptions1: z.string().optional(),
      contentOptions2: z.string().optional(),
      whereIStand: z.string().optional(),
      myActionRequired: z.string().optional(),
      cost: z.string().optional(),
      status: z.enum(["active", "follow-up", "closed"]).optional(),
      respondBy: z.string().optional(),
      lastContact: z.string().optional(),
      dateEngaged: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createContactTracker(input as any);
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      email: z.string().optional(),
      company: z.string().optional(),
      website: z.string().optional(),
      countryOfOrigin: z.string().optional(),
      content: z.string().optional(),
      contentOptions1: z.string().optional(),
      contentOptions2: z.string().optional(),
      whereIStand: z.string().optional(),
      myActionRequired: z.string().optional(),
      cost: z.string().optional(),
      priority: z.boolean().optional(),
      status: z.enum(["active", "follow-up", "closed"]).optional(),
      respondBy: z.string().optional(),
      lastContact: z.string().optional(),
      dateEngaged: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return updateContactTracker(id, data as any);
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      return deleteContactTracker(input.id);
    }),
    listNotes: adminProcedure.input(z.object({ contactId: z.number() })).query(async ({ ctx, input }) => {
      return listContactTrackerNotes(input.contactId);
    }),
    addNote: adminProcedure.input(z.object({
      contactId: z.number(),
      note: z.string().min(1),
    })).mutation(async ({ ctx, input }) => {
      return addContactTrackerNote({ contactId: input.contactId, note: input.note });
    }),
    deleteNote: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      return deleteContactTrackerNote(input.id);
    }),
  }),

  mediaKit: router({
    list: publicProcedure.query(async () => {
      return listMediaKitAssets();
    }),
    create: adminProcedure.input(z.object({
      title: z.string().min(1),
      category: z.enum(["headshot", "logo", "bio", "press-release", "other"]),
      description: z.string().optional(),
      fileUrl: z.string().url(),
      fileKey: z.string(),
      fileType: z.string().optional(),
      thumbnailUrl: z.string().optional(),
      sortOrder: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createMediaKitAsset(input);
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      return deleteMediaKitAsset(input.id);
    }),
  }),

  // â”€â”€ Business Proposals â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  businessProposal: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Name is required"),
        companyName: z.string().min(1, "Company name is required"),
        email: z.string().email("Valid email required"),
        phone: z.string().min(1, "Phone number is required"),
      }))
      .mutation(async ({ input }) => {
        await saveBusinessProposal(input);
        await sendBusinessProposalNotification(input);
        await notifyOwner({
          title: `New Business Proposal: ${input.name} \u2014 ${input.companyName}`,
          content: `From: ${input.email}\nPhone: ${input.phone}\nCompany: ${input.companyName}`,
        });
        return { success: true };
      }),

    adminList: adminProcedure.query(async ({ ctx }) => {
      return listAllBusinessProposals();
    }),

    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteBusinessProposal(input.id);
        return { success: true };
      }),
  }),
  navSettings: router({
    getAll: publicProcedure.query(async () => {
      return getNavSettings();
    }),
    update: adminProcedure
      .input(z.array(z.object({ navKey: z.string(), label: z.string(), visible: z.boolean() })))
      .mutation(async ({ ctx, input }) => {
        await bulkUpdateNavSettings(input);
        return { success: true };
      }),
  }),

  // â”€â”€ Private Contacts (admin + token-gated public) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  privateContacts: router({
    list: adminProcedure.query(async ({ ctx }) => {
      return listPrivateContacts();
    }),
    create: adminProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().optional(),
        website: z.string().optional(),
        company: z.string().optional(),
        countryOfOrigin: z.string().optional(),
        content: z.string().optional(),
        contentOptions1: z.string().optional(),
        contentOptions2: z.string().optional(),
        whereIStand: z.string().optional(),
        myActionRequired: z.string().optional(),
        cost: z.string().optional(),
        lastContact: z.string().optional(),
        respondBy: z.string().optional(),
        dateEngaged: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createPrivateContact(input);
        return { success: true };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().optional(),
        website: z.string().optional(),
        company: z.string().optional(),
        countryOfOrigin: z.string().optional(),
        content: z.string().optional(),
        contentOptions1: z.string().optional(),
        contentOptions2: z.string().optional(),
        whereIStand: z.string().optional(),
        myActionRequired: z.string().optional(),
        cost: z.string().optional(),
        lastContact: z.string().optional(),
        respondBy: z.string().optional(),
        dateEngaged: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updatePrivateContact(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deletePrivateContact(input.id);
        return { success: true };
      }),
    listByToken: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .query(async ({ input }) => {
        const expectedToken = getPrivateContactsToken();
        if (!expectedToken) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Private contacts token is not configured on this server.",
          });
        }
        if (!timingSafeEqualStrings(input.token.trim(), expectedToken)) {
          console.warn("[Auth] Failed privateContacts.listByToken attempt");
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid token",
          });
        }
        return listPrivateContacts();
      }),
  }),
  // â”€â”€ Email Previews (admin only) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  emailPreview: router({
    getAll: adminProcedure.query(async ({ ctx }) => {
      return getAllEmailPreviews();
    }),
    getOne: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        const saved = await getEmailTemplate(input.key);
        return getEmailPreview(input.key as EmailPreviewKey, saved ?? undefined);
      }),
    sendTest: adminProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const saved = await getEmailTemplate(input.key);
        return sendTestEmail(input.key as EmailPreviewKey, saved ?? undefined);
      }),
    getTemplate: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        return getEmailTemplate(input.key);
      }),
    saveTemplate: adminProcedure
      .input(z.object({
        key: z.string(),
        subject: z.string().nullable(),
        bodyOverride: z.string().nullable(),
      }))
      .mutation(async ({ ctx, input }) => {
        await upsertEmailTemplate(input.key, input.subject, input.bodyOverride);
        return { success: true };
      }),
    resetTemplate: adminProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await deleteEmailTemplate(input.key);
        return { success: true };
      }),
  }),

  // ── Podcast & Radio Hub ──────────────────────────────────────────────────
  podcast: router({
    listPublished: publicProcedure.query(async () => {
      return listPublishedPodcastEpisodes();
    }),
    adminList: adminProcedure.query(async () => {
      return listAllPodcastEpisodes();
    }),
    create: adminProcedure
      .input(
        z.object({
          episodeNumber: z.number().int().min(1).max(9999),
          title: z.string().min(2).max(255),
          description: z.string().min(5).max(5000),
          category: z.string().min(1).max(100).default("Motivation"),
          duration: z.string().min(1).max(32).default("30:00"),
          publishedAt: z.string().optional(),
          audioUrl: z.string().max(2000).nullable().optional(),
          audioFileKey: z.string().max(512).nullable().optional(),
          audioSizeBytes: z.number().int().min(0).nullable().optional(),
          audioMimeType: z.string().max(128).nullable().optional(),
          videoUrl: z.string().max(2000).nullable().optional(),
          coverImageUrl: z.string().max(2000).nullable().optional(),
          externalUrl: z.string().max(2000).nullable().optional(),
          published: z.boolean().default(true),
        })
      )
      .mutation(async ({ input }) => {
        const slug = slugifyPodcastTitle(input.title, input.episodeNumber);
        const pubDate = input.publishedAt ? new Date(input.publishedAt) : new Date();
        return createPodcastEpisode({
          episodeNumber: input.episodeNumber,
          slug,
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category.trim() || "Motivation",
          duration: input.duration.trim() || "30:00",
          publishedAt: Number.isNaN(pubDate.getTime()) ? new Date() : pubDate,
          audioUrl: input.audioUrl?.trim() || null,
          audioFileKey: input.audioFileKey?.trim() || null,
          audioSizeBytes: input.audioSizeBytes ?? null,
          audioMimeType: input.audioMimeType?.trim() || null,
          videoUrl: input.videoUrl?.trim() || null,
          coverImageUrl: input.coverImageUrl?.trim() || null,
          externalUrl: input.externalUrl?.trim() || null,
          published: input.published,
        });
      }),
    update: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          episodeNumber: z.number().int().min(1).max(9999).optional(),
          title: z.string().min(2).max(255).optional(),
          description: z.string().min(5).max(5000).optional(),
          category: z.string().min(1).max(100).optional(),
          duration: z.string().min(1).max(32).optional(),
          publishedAt: z.string().optional(),
          audioUrl: z.string().max(2000).nullable().optional(),
          audioFileKey: z.string().max(512).nullable().optional(),
          audioSizeBytes: z.number().int().min(0).nullable().optional(),
          audioMimeType: z.string().max(128).nullable().optional(),
          videoUrl: z.string().max(2000).nullable().optional(),
          coverImageUrl: z.string().max(2000).nullable().optional(),
          externalUrl: z.string().max(2000).nullable().optional(),
          published: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, publishedAt, ...rest } = input;
        const patch: Record<string, unknown> = {};
        if (rest.episodeNumber !== undefined) patch.episodeNumber = rest.episodeNumber;
        if (rest.title !== undefined) patch.title = rest.title.trim();
        if (rest.description !== undefined) patch.description = rest.description.trim();
        if (rest.category !== undefined) patch.category = rest.category.trim();
        if (rest.duration !== undefined) patch.duration = rest.duration.trim();
        if (rest.audioUrl !== undefined) patch.audioUrl = rest.audioUrl?.trim() || null;
        if (rest.audioFileKey !== undefined) patch.audioFileKey = rest.audioFileKey?.trim() || null;
        if (rest.audioSizeBytes !== undefined) patch.audioSizeBytes = rest.audioSizeBytes;
        if (rest.audioMimeType !== undefined) patch.audioMimeType = rest.audioMimeType?.trim() || null;
        if (rest.videoUrl !== undefined) patch.videoUrl = rest.videoUrl?.trim() || null;
        if (rest.coverImageUrl !== undefined) patch.coverImageUrl = rest.coverImageUrl?.trim() || null;
        if (rest.externalUrl !== undefined) patch.externalUrl = rest.externalUrl?.trim() || null;
        if (rest.published !== undefined) patch.published = rest.published;
        if (publishedAt) {
          const parsed = new Date(publishedAt);
          if (!Number.isNaN(parsed.getTime())) patch.publishedAt = parsed;
        }
        return updatePodcastEpisode(id, patch);
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input }) => {
        return deletePodcastEpisode(input.id);
      }),
  }),
});
export type AppRouter = typeof appRouter;
