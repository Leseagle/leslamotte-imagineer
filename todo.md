# Les LaMotte Imagineer — Project TODO

## Design System & Layout
- [x] Global CSS design tokens (colors, fonts, spacing)
- [x] Google Fonts: Bebas Neue, Cormorant Garamond, Inter
- [x] Film grain texture overlay component
- [x] Sticky transparent-to-solid navbar with all pages
- [x] Footer component with links and social info

## Home Page
- [x] Animated fade-in hero with layered gradients + film grain
- [x] Scrolling press/award marquee ticker
- [x] Animated stat counters (books, awards, countries, years)
- [x] Editorial two-column about section with decorative offset border
- [x] Reveal-on-scroll animations throughout

## Books Page
- [x] Books grid with cover images, titles, descriptions
- [x] Buy/Amazon links for each book
- [x] Featured book highlight section

## Music & Awards Page
- [x] Music discography section
- [x] Awards showcase with badges
- [x] Radio stations / streaming info
- [x] Album art display

## Portfolio Page
- [x] Design portfolio grid
- [x] Project categories (branding, product, marketing)
- [x] Category filter tabs

## SolarTrek Page
- [x] SolarTrek mission and description
- [x] Workshops info
- [x] DIY solar charger book link
- [x] Contact/inquiry CTA

## Blog Page
- [x] Blog post listing with DB-backed posts
- [x] Blog post detail view
- [ ] Admin: create/edit/delete posts (future enhancement)

## Contact Page
- [x] Contact form with DB storage
- [x] Contact info display
- [x] Owner notification on form submission

## Members Page
- [x] Members-only login gate
- [x] Protected content area
- [x] Member dashboard with perks display

## Database & Backend
- [x] Blog posts table
- [x] Contact submissions table
- [x] tRPC procedures for blog and contact

## Testing
- [x] Vitest tests for blog procedures
- [x] Vitest tests for contact procedures

## Legal Pages
- [x] Privacy Policy page (full content, on-brand design)
- [x] Terms of Service page (full content, on-brand design)
- [x] Footer links to Privacy Policy and Terms of Service
- [x] Route registration for /privacy and /terms

## Enhancements (Round 2)
- [x] Source and upload hero background image for Les LaMotte
- [x] Wire hero image into Home page hero section
- [x] Seed Blog with 5 initial posts (motivation, music, solar, entrepreneurship, history)
- [x] Build Speaking/Booking page (/speaking) with detailed inquiry form
- [x] Add Speaking page to navbar and footer navigation
- [x] Build rich Members area: exclusive downloads, resources, video links, community content
- [x] Add Members welcome section with tiered content display

## Newsletter Signup (Round 3)
- [x] newsletter_subscribers DB table + migration
- [x] tRPC subscribe procedure (public) with duplicate-email guard
- [x] Owner notification on each new subscriber
- [x] NewsletterSignup component (on-brand, inline footer form)
- [x] Wire component into Footer
- [x] Vitest tests for newsletter subscribe procedure

## Admin Subscriber Page (Round 4)
- [x] Admin-only tRPC procedures: subscriber stats, search/filter, deactivate, CSV export
- [x] /admin/subscribers page with stats cards, searchable table, and CSV download
- [x] Role-gated route (admin only, redirect non-admins)
- [x] Admin nav link visible only to admin users
- [x] Vitest tests for new admin procedures

## Cross-Browser Compatibility (Round 5)
- [x] Add RGB/HSL fallbacks for all oklch() color values (Safari <16.4, Firefox <113)
- [x] Add -webkit-backdrop-filter prefix for navbar blur (Safari)
- [x] Fix scroll-behavior: smooth with JS polyfill for Safari
- [x] Fix IntersectionObserver usage for scroll reveal (Safari 12+)
- [x] Add -webkit-font-smoothing and -moz-osx-font-smoothing
- [x] Fix CSS grid subgrid / gap fallbacks
- [x] Fix marquee animation -webkit- prefix
- [x] Ensure useCountUp uses requestAnimationFrame safely
- [x] Fix any CSS custom property fallbacks for older Safari
- [x] Test and verify all pages render correctly cross-browser

## Contact Admin Page (Round 6)
- [x] Admin-only tRPC procedures: contact stats, search/filter, mark-read, delete
- [x] /admin/contact page with stats cards, searchable table, and CSV export
- [x] Role-gated route (admin only)
- [x] Admin nav dropdown or links for both admin pages
- [x] Vitest tests for new admin contact procedures

## Email Notifications via Resend (Round 7)
- [ ] Install Resend SDK
- [ ] Add RESEND_API_KEY secret
- [ ] Create server/email.ts helper with branded HTML email template
- [ ] Wire email send into contact.submit tRPC procedure
- [ ] Wire email send into speaking inquiry submit procedure
- [ ] Test end-to-end email delivery

## Email Cleanup (Round 7b)
- [x] Replace all email addresses sitewide with les@leslamotte.com

## Typography Tweak (Round 8)
- [x] Make "Imagineer" word larger in hero headline

## Navbar Link Audit (Round 9)
- [x] Verify all navbar links route correctly to their pages

## Blog Admin Panel (Round 10)
- [ ] Install @tiptap/react rich-text editor
- [ ] Add backend: updatePost, deletePost, togglePublish tRPC procedures
- [ ] /admin/blog list page: stats, post table, publish/unpublish/delete actions
- [ ] /admin/blog/new: rich-text editor with title, slug, excerpt, category, read time
- [ ] /admin/blog/edit/:id: pre-populated editor for existing posts
- [ ] Wire all routes and update Admin nav dropdown
- [ ] Vitest tests for new blog admin procedures

## Missing Pages from Old Nav (Round 10b)
- [x] Music Store page (/music-store) — streaming links, album purchases, digital downloads
- [x] Q&A Radio page (/radio) — podcast/radio show archive, episode listing
- [x] DIY Shop page (/shop) — DIY Christmas Cabin Kit and specialty products
- [x] Add all 3 new pages to navbar and footer

## Q&A Radio Load More (Round 11)
- [x] Add paginated Load More button to episode archive (show 4 initially, load 4 more per click)

## Newsletter Popup (Round 12)
- [x] NewsletterPopup component — appears after 3s, animated slide-up modal
- [x] localStorage dismiss — once dismissed or subscribed, never shows again for 30 days
- [x] Wire into App.tsx so it appears on all pages

## Resend Email Integration (Round 13)
- [x] server/email.ts helper with branded HTML templates
- [x] Wire into contact form submit procedure
- [x] Wire into speaking inquiry submit procedure (uses contact.submit)
- [x] Validate Resend API key with vitest (5 tests passing)

## Resend Sender Update (Round 14)
- [x] Update FROM address to notifications@leslamotte.com (domain verified)

## Marketing Consent Opt-In (Round 15)
- [x] Add marketingConsent boolean column to newsletter_subscribers table
- [x] Update subscribe tRPC procedure to accept and store marketingConsent
- [x] Add opt-in checkbox to footer NewsletterSignup component
- [x] Add opt-in checkbox to NewsletterPopup component
- [x] Show consent status in AdminSubscribers page
- [x] Update vitest tests for new consent field (existing tests still pass)

## Blog Admin Panel (Round 16)
- [x] Install TipTap rich-text editor packages
- [x] Add admin blog tRPC procedures: create, update, delete, publish/unpublish, getById
- [x] /admin/blog list page: stats, sortable table, publish toggle, delete confirmation
- [x] /admin/blog/new editor page with TipTap, title, excerpt, category, slug, cover image URL, draft/publish
- [x] /admin/blog/edit/:id editor page pre-filled with existing post data
- [x] Add Admin Blog link to admin dropdown in Navbar
- [x] Wire all routes in App.tsx
- [x] Add TipTap prose styles to index.css

## Film Page (Round 17)
- [x] Build Film page (/film) with on-brand dark design
- [x] Add Film link to navbar
- [x] Add Film link to footer
- [x] Wire /film route in App.tsx

## Film Page Video Embed (Round 18)
- [x] Add HeyGen video "Film Adaptation Potential — Imagineer Your Future" to Film page

## Film Adaptation Inquiry Form (Round 19)
- [x] DB table for film_inquiry_submissions
- [x] tRPC procedures: submit (public) + adminList/adminStats/adminDelete (admin)
- [x] Email notification to les@leslamotte.com on new film inquiry
- [x] Build /film-inquiry page with styled form (First Name, Last Name, Company, Email, Web Address)
- [x] Link Film page label to /film-inquiry
- [x] Add Film Inquiries to admin nav dropdown
- [x] Set les@leslamotte.com and alamotte1956@gmail.com as admin (auto-promoted on every login)
- [x] Existing DB user promoted to admin role directly

## Film Inquiry Priority Flag (Round 20)
- [x] Add priority boolean column to film_inquiries table (default false)
- [x] Generate and apply Drizzle migration
- [x] Add toggleFilmInquiryPriority DB helper
- [x] Add filmInquiry.adminTogglePriority tRPC procedure
- [x] Update AdminFilmInquiries UI: priority flag button, visual indicator, sort priority-first
- [x] Update vitest tests for priority toggle (51 tests passing)

## Film Inquiry Private Notes (Round 21)
- [x] Add adminNotes text column to film_inquiries table
- [x] Generate and apply Drizzle migration
- [x] Add updateFilmInquiryNotes DB helper
- [x] Add filmInquiry.adminSaveNotes tRPC procedure
- [x] Update AdminFilmInquiries detail modal with inline notes editor (auto-save on blur)
- [x] Show notes preview indicator in table row (note icon if notes exist)
- [x] Update vitest tests for saveNotes procedure (56 tests passing)

## Film Inquiry Production Type Field (Round 22)
- [x] Add productionTypes varchar column to film_inquiries table (comma-separated values)
- [x] Generate and apply Drizzle migration
- [x] Update filmInquiry.submit tRPC input to accept productionTypes array
- [x] Update saveFilmInquiry DB helper to store productionTypes
- [x] Add checkbox UI to FilmInquiry form (Narrative Feature, Limited Series, Documentary)
- [x] Display production types in AdminFilmInquiries detail modal and table row
- [x] Update email notification to include production types
- [x] Update vitest tests for production types (58 tests passing)

## Stripe Integration (Round 24)
- [x] Scaffold Stripe via webdev_add_feature
- [x] Create Stripe checkout session tRPC procedure (shop.createCheckout)
- [x] Wire Buy Direct buttons on Shop page (DIY Christmas Cabin Kit $29.99)
- [x] Wire Buy Direct buttons on Music Store page (3 albums $9.99 each)
- [x] Add /order-success page
- [x] 58 tests passing

## Detailed Order Summary Page (Round 25)
- [x] Add shop.getOrderSummary tRPC procedure (fetches Stripe session by session_id)
- [x] Update checkout success_url to pass {CHECKOUT_SESSION_ID}
- [x] Rewrite OrderSuccess page with real product name, price, qty, email, payment method
- [x] Handle loading/error/expired states gracefully
- [x] 58 tests passing

## PDF Receipt Download (Round 26)
- [x] Add PDFKit npm package for server-side PDF generation
- [x] Add GET /api/receipt/:sessionId endpoint that generates and streams a branded PDF receipt
- [x] Add "Download Receipt (PDF)" button to OrderSuccess page with loading state
- [x] Style PDF with Les LaMotte branding (gold header, order details, footer)
- [x] 58 tests passing

## Order History Page (Round 27)
- [x] Add orders table to Drizzle schema (stripeSessionId, userId, productName, amountTotal, currency, createdAt)
- [x] Generate and apply Drizzle migration
- [x] Add saveOrder DB helper
- [x] Add Stripe webhook handler (checkout.session.completed) to save orders
- [x] Add shop.listMyOrders tRPC procedure (protected, returns user's orders)
- [x] Build /orders page with order list, date, product, amount, status, re-download receipt button
- [x] Register /orders route in App.tsx
- [x] Add Orders link in Navbar (visible to logged-in users only)
- [x] Write vitest tests for orders (10 new tests, 68 total passing)

## AI Assistant Chat Bot (Round 28)
- [x] Add assistant.chat tRPC procedure with Les LaMotte knowledge base system prompt
- [x] Build AssistantChatBot floating popup component with AI responses and quick replies
- [x] Wire AssistantChatBot to trigger after newsletter signup popup submission
- [x] Write vitest tests for assistant.chat (5 tests, 74 total passing)

## Newsletter Popup Session Fix (Round 29)
- [x] Show popup on every new browser session (sessionStorage flag)
- [x] Only suppress for 30 days after successful subscription (localStorage)
- [x] Closing/dismissing without subscribing shows popup again next session
- [x] 74 tests still passing

## SEO — Sitemap & Robots (Round 30)
- [x] Create client/public/sitemap.xml with all 16 public routes, priorities, and change frequencies
- [x] Create client/public/robots.txt — allows all crawlers, blocks /admin/ and private routes, references sitemap
- [x] Both files verified accessible at /sitemap.xml and /robots.txt

## Performance Optimisation (Round 31)
- [x] Route-level code splitting: all 25 pages now lazy-loaded with React.lazy + Suspense
- [x] Vite manualChunks: bundle split into vendor-react, vendor-tiptap, vendor-radix, vendor-trpc, vendor-misc + per-page chunks
- [x] Main bundle reduced from 1,671 KB to 126 KB (92% reduction for initial load)
- [x] TipTap editor isolated to vendor-tiptap chunk (338 KB) — only loads on admin blog pages
- [x] Hero background image preloaded via <link rel="preload"> in index.html
- [x] CDN preconnect added for CloudFront asset delivery
- [x] Google Fonts made non-render-blocking (media="print" onload swap pattern)
- [x] 74 tests still passing

## Browser Compatibility (Round 32)
- [x] Replaced 313 inline oklch() values across 21 page/component files with CSS variables and hex fallbacks
- [x] SVG stroke attributes in Navbar replaced with hex colours (SVG attributes never support oklch)
- [x] Tailwind arbitrary oklch classes replaced with CSS variable equivalents
- [x] Navbar refactored to use CSS classes instead of inline oklch style props
- [x] Added nav helper CSS classes to index.css (nav-link-active, nav-link-idle, nav-mobile-menu, etc.)
- [x] Vite build target set to chrome111/firefox113/safari15.4/edge111
- [x] CSS variables already had hex fallbacks in :root + @supports (color: oklch) pattern
- [x] backdrop-filter already had -webkit- prefix; aspect-ratio already had @supports fallback
- [x] 74 tests passing, 0 TypeScript errors, production build clean

## SEO — Title & Heading Fixes (Round 34)
- [x] Install react-helmet-async and add HelmetProvider to main.tsx
- [x] Add Helmet to Home.tsx with extended title (56 chars, within 30–60 target): "Les LaMotte — Motivational Speaker, Author & Imagineer"
- [x] Confirmed H1 ("LES LAMOTTE") and H2 ("SPEAKER · AUTHOR · DESIGNER · IMAGINEER") already exist in Home.tsx
- [x] Removed redundant useEffect document.title in favour of Helmet

## Black Screen Fix (Round 35)
- [x] Diagnosed: Tailwind v4 compiled @apply bg-background to hardcoded #010100 (pure black) at build time
- [x] Fixed: replaced @apply bg-background/text-foreground on body with explicit CSS variable references (background-color: var(--color-background); color: var(--color-foreground))
- [x] Verified: built CSS now shows body{background-color:var(--color-background)} instead of hardcoded black
- [x] 74 tests passing

## Production Home Screen Fix (Round 36)
- [ ] Diagnose why home screen is not loading on production server
- [ ] Apply fix to ensure production build renders correctly
- [ ] Verify fix and save checkpoint
