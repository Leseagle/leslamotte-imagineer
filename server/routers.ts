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

    adminDelete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Unauthorized");
        await hardDeleteSubscriber(input.id);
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
  }),
  contactTracker: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return listContactTrackers();
    }),
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return getContactTracker(input.id);
    }),
    create: protectedProcedure.input(z.object({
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
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return createContactTracker(input as any);
    }),
    update: protectedProcedure.input(z.object({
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
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      const { id, ...data } = input;
      return updateContactTracker(id, data as any);
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return deleteContactTracker(input.id);
    }),
    listNotes: protectedProcedure.input(z.object({ contactId: z.number() })).query(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return listContactTrackerNotes(input.contactId);
    }),
    addNote: protectedProcedure.input(z.object({
      contactId: z.number(),
      note: z.string().min(1),
    })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return addContactTrackerNote({ contactId: input.contactId, note: input.note });
    }),
    deleteNote: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return deleteContactTrackerNote(input.id);
    }),
  }),

  mediaKit: router({
    list: publicProcedure.query(async () => {
      return listMediaKitAssets();
    }),
    create: protectedProcedure.input(z.object({
      title: z.string().min(1),
      category: z.enum(["headshot", "logo", "bio", "press-release", "other"]),
      description: z.string().optional(),
      fileUrl: z.string().url(),
      fileKey: z.string(),
      fileType: z.string().optional(),
      thumbnailUrl: z.string().optional(),
      sortOrder: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return createMediaKitAsset(input);
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return deleteMediaKitAsset(input.id);
    }),
  }),

  // ── Business Proposals ──────────────────────────────────────────────────────────────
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

    adminList: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return listAllBusinessProposals();
    }),

    adminDelete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await deleteBusinessProposal(input.id);
        return { success: true };
      }),
  }),
  navSettings: router({
    getAll: publicProcedure.query(async () => {
      return getNavSettings();
    }),
    update: protectedProcedure
      .input(z.array(z.object({ navKey: z.string(), label: z.string(), visible: z.boolean() })))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await bulkUpdateNavSettings(input);
        return { success: true };
      }),
  }),

  // ── Private Contacts (admin + token-gated public) ─────────────────────────
  privateContacts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return listPrivateContacts();
    }),
    create: protectedProcedure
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
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await createPrivateContact(input);
        return { success: true };
      }),
    update: protectedProcedure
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
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        const { id, ...data } = input;
        await updatePrivateContact(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await deletePrivateContact(input.id);
        return { success: true };
      }),
    listByToken: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const PRIVATE_TOKEN = process.env.PRIVATE_CONTACTS_TOKEN || 'les-private-xk9m-2026';
        if (input.token !== PRIVATE_TOKEN) throw new Error('Invalid token');
        return listPrivateContacts();
      }),
  }),
  // ── Email Previews (admin only) ────────────────────────────────────────────
  emailPreview: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') throw new Error('Forbidden');
      return getAllEmailPreviews();
    }),
    getOne: protectedProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        const saved = await getEmailTemplate(input.key);
        return getEmailPreview(input.key as EmailPreviewKey, saved ?? undefined);
      }),
    sendTest: protectedProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        const saved = await getEmailTemplate(input.key);
        return sendTestEmail(input.key as EmailPreviewKey, saved ?? undefined);
      }),
    getTemplate: protectedProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        return getEmailTemplate(input.key);
      }),
    saveTemplate: protectedProcedure
      .input(z.object({
        key: z.string(),
        subject: z.string().nullable(),
        bodyOverride: z.string().nullable(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await upsertEmailTemplate(input.key, input.subject, input.bodyOverride);
        return { success: true };
      }),
    resetTemplate: protectedProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new Error('Forbidden');
        await deleteEmailTemplate(input.key);
        return { success: true };
      }),
  }),
});
export type AppRouter = typeof appRouter;
