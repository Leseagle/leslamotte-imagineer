# Railway Deployment Guide — Les LaMotte Imagineer

This guide walks through every step required to deploy the Les LaMotte Imagineer site to [Railway](https://railway.app). The site is a full-stack React + Node.js application with a MySQL database, Stripe payments, Manus OAuth authentication, and an AI assistant. Estimated time: 30–45 minutes.

---

## Prerequisites

Before starting, ensure you have the following:

- A [Railway account](https://railway.app) (free tier is sufficient to start)
- Access to the GitHub repository connected to this project
- Your Stripe API keys (from [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys))
- Your Resend API key (from [resend.com/api-keys](https://resend.com/api-keys))
- Your Manus project credentials (App ID, Owner Open ID)

---

## Step 1 — Create a New Railway Project

1. Log in to [railway.app](https://railway.app) and click **New Project**.
2. Select **Deploy from GitHub repo**.
3. Authorize Railway to access your GitHub account if prompted.
4. Select the **leslamotte-imagineer** repository.
5. Railway will detect the `Dockerfile` and `railway.toml` automatically.

---

## Step 2 — Add a MySQL Database

The site requires a MySQL database. Railway provides a managed MySQL plugin.

1. Inside your Railway project, click **+ New Service**.
2. Select **Database → MySQL**.
3. Railway will provision a MySQL instance and automatically inject a `DATABASE_URL` environment variable into your web service.
4. Once provisioned, click the MySQL service and note the **connection string** — you will need it to run the initial database migration.

---

## Step 3 — Run the Database Migration

The database schema must be applied before the app can start. Run this once from your local machine or Railway's shell.

```bash
# From your local machine (with DATABASE_URL set):
DATABASE_URL="mysql://..." pnpm drizzle-kit migrate
```

Alternatively, use Railway's **Shell** feature:
1. Click your web service in Railway.
2. Click **Shell** in the top toolbar.
3. Run: `pnpm drizzle-kit migrate`

This creates all six tables: `users`, `blog_posts`, `contact_submissions`, `newsletter_subscribers`, `film_inquiries`, and `orders`.

---

## Step 4 — Configure Environment Variables

In Railway, click your web service → **Variables** tab → **Add Variable**. Add each variable listed below.

### Required Variables

| Variable | Value | Where to Get It |
|---|---|---|
| `NODE_ENV` | `production` | Set this literally |
| `DATABASE_URL` | Auto-injected | Provided by Railway MySQL plugin |
| `JWT_SECRET` | 64-char random hex | Run: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `VITE_APP_ID` | Your Manus App ID | Manus project settings |
| `OAUTH_SERVER_URL` | `https://api.manus.im` | Set this literally |
| `VITE_OAUTH_PORTAL_URL` | `https://manus.im` | Set this literally |
| `OWNER_OPEN_ID` | Your Manus user ID | Manus account settings |
| `OWNER_NAME` | `Les LaMotte` | Set this literally |
| `STRIPE_SECRET_KEY` | `sk_live_...` | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Stripe → Developers → Webhooks (see Step 6) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_live_...` | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `RESEND_API_KEY` | `re_...` | [Resend Dashboard](https://resend.com/api-keys) |
| `BUILT_IN_FORGE_API_URL` | `https://api.manus.im` | Manus project settings |
| `BUILT_IN_FORGE_API_KEY` | Your Manus Forge key | Manus project settings |
| `VITE_FRONTEND_FORGE_API_KEY` | Your Manus frontend key | Manus project settings |
| `VITE_FRONTEND_FORGE_API_URL` | `https://api.manus.im` | Set this literally |
| `VITE_APP_TITLE` | `Les LaMotte — Imagineer` | Set this literally |
| `VITE_APP_LOGO` | `https://leslamotte.com/favicon.ico` | Set this literally |

### Optional Variables

| Variable | Value | Purpose |
|---|---|---|
| `VITE_ANALYTICS_ENDPOINT` | Your analytics URL | Page view tracking |
| `VITE_ANALYTICS_WEBSITE_ID` | Your analytics site ID | Page view tracking |

> **Important:** Variables prefixed with `VITE_` are embedded into the frontend bundle at **build time**. If you change a `VITE_*` variable, you must trigger a new deployment for the change to take effect.

---

## Step 5 — Configure the Custom Domain

1. In Railway, click your web service → **Settings → Domains**.
2. Click **Add Custom Domain**.
3. Enter `leslamotte.com` and `www.leslamotte.com`.
4. Railway will provide DNS records (CNAME or A records).
5. Log in to your DNS provider (GoDaddy, Namecheap, Cloudflare, etc.) and add the records Railway specifies.
6. DNS propagation typically takes 5–30 minutes.

---

## Step 6 — Configure the Stripe Webhook

After deployment, Stripe must be told where to send payment events.

1. Go to [Stripe Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks).
2. Click **Add endpoint**.
3. Set the endpoint URL to: `https://leslamotte.com/api/stripe/webhook`
4. Under **Events to listen to**, select: `checkout.session.completed`
5. Click **Add endpoint**.
6. Copy the **Signing secret** (`whsec_...`) and add it as `STRIPE_WEBHOOK_SECRET` in Railway.

---

## Step 7 — Update the Manus OAuth Redirect URL

The site uses Manus OAuth for user login. Railway uses a different domain, so the OAuth redirect URL must be updated.

1. Log in to your Manus account and open the project settings.
2. Find the **OAuth Redirect URLs** section.
3. Add: `https://leslamotte.com/api/oauth/callback`
4. Save the settings.

---

## Step 8 — Deploy

1. Push any pending changes to the `main` branch of your GitHub repository.
2. Railway automatically detects the push and starts a new deployment.
3. Monitor the build logs in Railway → **Deployments**.
4. A successful deployment shows the build completing and the server logging `Server running on http://localhost:PORT/`.
5. Visit `https://leslamotte.com` to confirm the site is live.

---

## Step 9 — Verify the Deployment

After deployment, verify the following:

| Check | URL | Expected Result |
|---|---|---|
| Home page loads | `https://leslamotte.com` | Full hero section visible |
| Health check | `https://leslamotte.com/api/health` | `{"status":"ok","timestamp":"..."}` |
| Sitemap accessible | `https://leslamotte.com/sitemap.xml` | XML with 16 page entries |
| Login works | Click **Members** in nav | Redirects to Manus login |
| Stripe checkout | Add item to cart | Redirects to Stripe checkout |

---

## Troubleshooting

**Build fails with "pnpm: not found"**
The Dockerfile installs pnpm via `corepack`. Ensure the base image is `node:22-alpine` as specified.

**App crashes on startup with "DATABASE_URL is required"**
The `DATABASE_URL` environment variable is not set. Verify the MySQL plugin is connected to the web service in Railway.

**Login redirects to wrong URL**
Ensure `VITE_APP_ID` and `OAUTH_SERVER_URL` are set correctly, and that the Railway domain is added to the Manus OAuth redirect URLs.

**Stripe webhooks not received**
Verify the webhook endpoint URL in Stripe matches the Railway domain exactly, and that `STRIPE_WEBHOOK_SECRET` is set to the signing secret from the Stripe webhook settings page.

**AI assistant not responding**
The AI assistant uses `BUILT_IN_FORGE_API_KEY`. If migrating fully away from Manus, this must be replaced with an OpenAI API key and the `server/_core/llm.ts` helper updated accordingly.

---

## Important Notes on Manus-Specific Features

Several features of this site rely on Manus platform infrastructure. When deploying to Railway, these require replacement or reconfiguration:

| Feature | Manus Dependency | Railway Replacement |
|---|---|---|
| User login | Manus OAuth | Manus OAuth still works (just update redirect URL) |
| AI assistant | `BUILT_IN_FORGE_API_KEY` | Replace with OpenAI API key + update `server/_core/llm.ts` |
| File storage (S3) | Manus S3 bucket | Replace with AWS S3 or Cloudflare R2 + update `server/storage.ts` |
| Owner notifications | Manus notification API | Replace with email via Resend or remove |
| Analytics | Manus analytics | Replace with Plausible, Umami, or Google Analytics |

---

*Generated by Manus AI — Les LaMotte Imagineer project*
