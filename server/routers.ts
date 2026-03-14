import { z } from "zod";
import Stripe from "stripe";
import { STRIPE_PRODUCTS } from "./stripeProducts";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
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
  saveFilmInquiry,
  listAllFilmInquiries,
  getFilmInquiryStats,
  deleteFilmInquiry,
  toggleFilmInquiryPriority,
  updateFilmInquiryNotes,
  listOrdersByUserId,
  listOrdersByEmail,
  listAllOrders,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sendContactNotification, sendFilmInquiryNotification } from "./email";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── Blog ────────────────────────────────────────────────────────────────
  blog: router({
    listPosts: publicProcedure.query(async () => {
      return listPublishedPosts();
    }),

    getPost: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPostById(input.id);
      }),

    createPost: protectedProcedure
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
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await createPost({ ...input, publishedAt: new Date() });
        return { success: true };
      }),

    // ── Admin-only blog procedures ─────────────────────────────────────────
    adminList: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return listAllPosts();
    }),

    adminGetPost: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        return getPostById(input.id);
      }),

    adminUpdate: protectedProcedure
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
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        const { id, ...data } = input;
        if (data.published) data.published = true;
        await updatePost(id, data);
        return { success: true };
      }),

    adminDelete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await deletePost(input.id);
        return { success: true };
      }),

    adminTogglePublish: protectedProcedure
      .input(z.object({ id: z.number(), published: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await togglePostPublished(input.id, input.published);
        return { success: true };
      }),
  }),

  // ── Contact ─────────────────────────────────────────────────────────────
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
        // Send email notification to les@leslamotte.com
        await sendContactNotification({
          name: input.name,
          email: input.email,
          subject: input.subject ?? "General Inquiry",
          message: input.message,
        });
        // Also notify via platform notification
        await notifyOwner({
          title: `New Contact: ${input.name}`,
          content: `From: ${input.email}\nSubject: ${input.subject ?? "No subject"}\n\n${input.message}`,
        });
        return { success: true };
      }),

    listSubmissions: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return listContactSubmissions();
    }),

    // ── Admin-only contact procedures ──────────────────────────────────────
    adminList: protectedProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        return listAllContactSubmissions(input.search);
      }),

    adminStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return getContactStats();
    }),

    adminDelete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await deleteContactSubmission(input.id);
        return { success: true };
      }),
  }),

  // ── Newsletter ────────────────────────────────────────────────────────────────────────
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

    listSubscribers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return listNewsletterSubscribers();
    }),

    // ── Admin-only procedures ──────────────────────────────────────────────
    adminList: protectedProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        return listAllSubscribers(input.search);
      }),

    adminStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return getSubscriberStats();
    }),

    adminDeactivate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await deactivateSubscriber(input.id);
        return { success: true };
      }),

    adminReactivate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await reactivateSubscriber(input.id);
        return { success: true };
      }),
  }),

  // ── Film Inquiries ───────────────────────────────────────────────────────────────────────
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

    adminList: protectedProcedure
      .input(z.object({ search: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        return listAllFilmInquiries(input.search);
      }),

    adminStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return getFilmInquiryStats();
    }),

    adminDelete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await deleteFilmInquiry(input.id);
        return { success: true };
      }),

    adminTogglePriority: protectedProcedure
      .input(z.object({ id: z.number(), priority: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await toggleFilmInquiryPriority(input.id, input.priority);
        return { success: true };
      }),

    adminSaveNotes: protectedProcedure
      .input(z.object({ id: z.number(), notes: z.string().max(10000) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await updateFilmInquiryNotes(input.id, input.notes.trim() || null);
        return { success: true };
      }),
  }),

  // ── Stripe Checkout ─────────────────────────────────────────────────────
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

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" });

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
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-02-25.clover" });
        const session = await stripe.checkout.sessions.retrieve(input.sessionId, {
          expand: ["line_items", "line_items.data.price.product", "payment_intent"],
        });

        if (session.payment_status !== "paid") {
          throw new Error("Payment not completed");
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
          productId: session.metadata?.product_id ?? "",
          lineItems: lineItems.map((item) => ({
            name: item.description ?? (typeof item.price?.product === "object" ? (item.price?.product as import("stripe").Stripe.Product).name : "") ?? "",
            quantity: item.quantity ?? 1,
            amountTotal: item.amount_total ?? 0,
            currency: item.currency ?? "usd",
          })),
          paymentMethodType: paymentMethodDetails?.type ?? null,
          cardBrand: paymentMethodDetails?.card?.brand ?? null,
          cardLast4: paymentMethodDetails?.card?.last4 ?? null,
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

    listMyOrders: protectedProcedure.query(async ({ ctx }) => {
      // Try by userId first, then fall back to email for guest orders
      const byId = await listOrdersByUserId(ctx.user.id);
      if (byId.length > 0) return byId;
      if (ctx.user.email) return listOrdersByEmail(ctx.user.email);
      return [];
    }),

    adminListOrders: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return listAllOrders();
    }),
  }),

  // ── AI Assistant ─────────────────────────────────────────────────────────
  assistant: router({
    chat: publicProcedure
      .input(
        z.object({
          message: z.string().min(1).max(1000),
          history: z
            .array(
              z.object({
                role: z.enum(["user", "assistant"]),
                content: z.string(),
              })
            )
            .max(20)
            .default([]),
        })
      )
      .mutation(async ({ input }) => {
        const SYSTEM_PROMPT = `You are a friendly, knowledgeable assistant for Les LaMotte's website (LesLaMotte.com). Your role is to help visitors learn about Les and his work, and guide them toward the right resources.

About Les LaMotte:
- Les LaMotte is an author, speaker, musician, entrepreneur, and Imagineer based in the United States.
- He is the author of "Imagineer Your Future" — a book about discovering your passion and building the life you were designed to live.
- He is a musician who released the album "Sonrise: A New Tomorrow" featuring 9 original songs.
- He is the founder of SolarTrek, a project that teaches people to build solar chargers and off-grid energy systems.
- He is an entrepreneur who built Xtra Lite Displays starting with just $14 and grew it into a multi-million dollar company.
- He is a professional speaker available for keynotes, corporate events, leadership conferences, church events, and school engagements.
- He hosts "The Imagineer Podcast" featuring conversations about creativity, entrepreneurship, and living with purpose.
- He offers film/video production services and documentary work.
- His Members area provides exclusive content: downloadable resources, video masterclasses, chord charts, and community access.
- His books, music, and courses are available in the Shop.
- Contact email: les@leslamotte.com
- Website: LesLaMotte.com

Guidelines:
- Be warm, encouraging, and concise. Keep responses under 3 short paragraphs.
- If someone asks about booking Les for speaking, direct them to the Speaking page or les@leslamotte.com.
- If someone asks about film/video production, direct them to the Film page or les@leslamotte.com.
- If someone asks about purchasing books or music, direct them to the Shop.
- If someone asks a question you cannot confidently answer, say so honestly and suggest they email les@leslamotte.com.
- Never make up facts. If unsure, refer to les@leslamotte.com.
- Do not discuss competitors, politics, or anything unrelated to Les and his work.`;

        const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
          { role: "system", content: SYSTEM_PROMPT },
          ...input.history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
          { role: "user", content: input.message },
        ];

        const response = await invokeLLM({ messages });
        const rawContent = response.choices?.[0]?.message?.content;
        const reply = (typeof rawContent === "string" ? rawContent : null) ?? "I'm sorry, I had trouble generating a response. Please email les@leslamotte.com for assistance.";

        return { reply };
      }),
  }),
});

export type AppRouter = typeof appRouter;
