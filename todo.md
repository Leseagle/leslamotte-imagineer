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

## Gold-Outline Button Standardisation (Round 34)
- [x] Define reusable gold-outline button CSS class in index.css
- [x] Update all CTA buttons across all pages to use gold-outline style
- [x] Update form submit buttons to use gold-outline style
- [x] Update newsletter popup and footer subscribe buttons to gold-outline style

## Open Graph Tags (Round 37)
- [x] Add og:title, og:description, og:image, og:url, og:type to index.html
- [x] Add Twitter Card meta tags to index.html

## Per-Page Meta Descriptions (Round 38)
- [x] Install react-helmet-async and wrap app in HelmetProvider
- [x] Add unique meta description to Speaking page (152 chars)
- [x] Add unique meta description to Books page (137 chars)
- [x] Add unique meta description to Music page (126 chars)
- [x] Add unique meta description to Film page (160 chars)
- [x] Add unique meta description to Portfolio page (130 chars)

## Contact & Media Meta Descriptions (Round 39)
- [x] Add unique meta description to Contact page (143 chars)
- [x] Add unique meta description to Media (Radio) page (133 chars)

## Social Share Button (Round 40)
- [x] Build reusable ShareButton component (Facebook, Twitter/X, LinkedIn, copy link)
- [x] Add ShareButton to Home page
- [x] Add ShareButton to Speaking page
- [x] Add ShareButton to Books page
- [x] Add ShareButton to Music page
- [x] Add ShareButton to Film page
- [x] Add ShareButton to Portfolio page
- [x] Add ShareButton to Contact page
- [x] Add ShareButton to Media (Radio) page

## Sitemap & Google Search Console (Round 41)
- [x] Generate sitemap.xml for all public pages (12 URLs)
- [x] Add sitemap reference to robots.txt

## Canonical URL Tags (Round 42)
- [ ] Add canonical link tag to Home page
- [ ] Add canonical link tag to Speaking page
- [ ] Add canonical link tag to Books page
- [ ] Add canonical link tag to Music page
- [ ] Add canonical link tag to Film page
- [ ] Add canonical link tag to Portfolio page
- [ ] Add canonical link tag to Contact page
- [ ] Add canonical link tag to Radio/Media page
- [ ] Add canonical link tag to Shop page
- [ ] Add canonical link tag to MusicStore page

## Rename Q&A Radio → Q&A (Round 43)
- [x] Replace all occurrences of "Q&A Radio" with "Q&A" across all files

## Q&A Sort Filter (Round 44)
- [x] Add Sort by Latest / Sort by Oldest controls to Q&A episode list

## Full Link Audit & Fix (Round 45)
- [ ] Audit all nav links, buttons, and CTAs across every page
- [ ] Fix all dead links, broken routes, 401 errors, and placeholder buttons

## Dead Code Removal (Round 46)
- [x] Remove unused imports, unreachable routes, no-op handlers, and unused components

## 404 Not Found Page (Round 47)
- [x] Create branded NotFound.tsx page with Return Home button
- [x] Register as catch-all route in App.tsx (already wired)

## Flip-Book Link on Books Page (Round 48)
- [x] Add HeyZine flip-book link to Books page Author section

## Amazon bit.ly Button on Books Page (Round 49)
- [x] Replace original Amazon button with bit.ly/Imagineer-Amazon; Read Flip Book button first, Buy on Amazon second

## Update Book Card Amazon Links (Round 50)
- [x] Replace all amazonUrl values in Books.tsx data array with bit.ly/Imagineer-Amazon

## Links Under Books in Author Section (Round 51)
- [ ] Add Read Flip Book (heyzine.com) and Buy on Amazon (bit.ly/Imagineer-Amazon) buttons under each book card in the Author section

## Author Image Gallery on Books Page (Round 52)
- [x] Upload 3 author/book images to CDN
- [x] Add image gallery under books in Author section of Books page
- [x] Re-upload images with fresh CDN URLs (--webdev flag) and update Books.tsx
- [x] Remove reveal animation class from Author Gallery (was blocking visibility)
- [x] Make each gallery image clickable with appropriate links
- [x] Fix test timeout: add email module mock to blog.contact.test.ts

## Footer Link Audit & Fix (Round 53)
- [x] Audit all footer links — all 13 nav links map to valid routes in App.tsx
- [x] Privacy Policy (/privacy) and Terms of Service (/terms) pages confirmed present
- [x] All footer links verified working (no dead links or 401 errors)

## Footer Navigation Fix (Round 54)
- [x] Replace wouter Link with native anchor tags + pushState in Footer.tsx
- [x] Add handleNavClick helper: pushState + popstate event + scroll to top
- [x] All 13 footer nav links now work in Manus preview panel and on published site
- [x] Privacy Policy and Terms of Service bottom-bar links also fixed
- [x] 58 tests still passing

## Featured Book Cover Image (Round 55)
- [x] Upload Imagineer Your Future cover image to CDN
- [x] Replace placeholder box in Books page featured section with actual cover image

## Clickable Book Cover (Round 56)
- [x] Wrap featured book cover image in link to bit.ly/Imagineer-Amazon
- [x] Add hover overlay with "Buy on Amazon →" gold label and subtle scale animation

## 3D Book Cover on Books Page (Round 57)
- [x] Upload IYF-3DBookConstruct.webp to CDN
- [x] Replace flat cover image with 3D book render in featured box on Books page

## Flip-Book URL Update (Round 58)
- [x] Updated all 3 flip-book links in Books.tsx to https://heyzine.com/flip-book/df778f6532.html#page/1

## Flip-Book URL Update (Round 58)
- [x] Updated all 3 flip-book links in Books.tsx to https://heyzine.com/flip-book/df778f6532.html#page/1

## Amazon Link Update (Round 59)
- [x] Updated all Amazon links in Books.tsx to https://a.co/d/08TUaSdw (8 occurrences)
- [x] Book cover image wrapper, hover overlay button, and Buy on Amazon button all link to new URL

## Solar Charger Amazon Link (Round 60)
- [x] Updated "Build Your FREE ENERGY Solar Charger" amazonUrl to https://a.co/d/0anIs54Y

## Solar Charger Book Cover Image (Round 61)
- [x] Upload solar-charger-cover.jpg to CDN
- [x] Add coverImage field to Solar Charger book data entry
- [x] Update book card rendering to show cover image when available (with hover overlay)
- [x] Cover image is clickable link to Amazon purchase page

## Solar Charger Cover Proportions Fix (Round 62)
- [x] Changed book cover image from object-cover to object-contain so the full cover shows without cropping

## Sonrise Songbook Cover + Hover Effects (Round 63)
- [x] Upload sonrise-songbook-cover.jpg to CDN
- [x] Add coverImage and correct Amazon link (https://a.co/d/0j3Kj9h5) to Sonrise book entry
- [ ] Apply hover scale/lift effects to Music track rows, Portfolio cards, Blog post cards, Shop product cards

## Creative Writing Cover + Hover Effects (Round 64)
- [x] Upload creative-writing-songwriting-101-cover.jpg to CDN
- [x] Add coverImage and Amazon link (https://a.co/d/04ibwFff) to Creative Writing book entry
- [x] Added hover-lift to Music track rows, Blog post cards, Shop product cards
- [x] Added hover-scale to Music award icons, Portfolio project icons, Shop product icons
- [x] Enhanced dark-card hover with scale(1.01) in addition to translateY
- [x] Added .hover-lift and .hover-scale utility classes to index.css

## Books Page Filter Feature (Round 65)
- [ ] Add genre filter buttons (All, Inspiration, Music, Writing, History) to Books page
- [ ] Add publication date sort (Newest First / Oldest First) to Books page
- [ ] Animate filtered results with smooth fade/transition

## WWI Diary Cover + Filter Feature (Round 66)
- [x] Upload WWI Diary cover image to CDN
- [x] Add coverImage and Amazon link (https://a.co/d/090h2JDR) to World War One Diary book entry
- [x] Add genre filter pills and date sort controls to Books page grid section
- [x] Fix JSX parse error (stray > character in grid div)

## Books Search Bar (Round 67)
- [x] Add search input above the genre filter on the Books page
- [x] Filter books by title, description, genre, and quote in real time
- [x] Clear search button (×) when query is non-empty
- [x] Show "no results" message with reset option

## Remove Share Button from Books Hero (Round 68)
- [x] Remove ShareButton component from the Books page hero/author area

## Remove Books Hero Subtitle (Round 69)
- [x] Remove "From motivational memoir to DIY solar guides..." text from Books page hero

## Tighten Books Page Spacing (Round 70)
- [x] Reduce padding between BOOKS title hero section and featured/grid content below (py-20 → py-8, featured py-20 → py-6)
- [x] Fix stray JSX > character causing esbuild error (was stale log; tsc confirms 0 errors)

## White Screen Fix (Round 71)
- [x] Diagnosed white screen: stale esbuild error log from before server restart; tsc reports 0 errors; page renders correctly after server restart

## Functional Share Button (Round 72)
- [x] Found ShareButton component — already had Facebook/Twitter/LinkedIn + Copy link logic
- [x] Fixed dropdown CSS variables (color-surface/color-text → color-card/color-foreground) so dropdown is now visible
- [x] Copy link button shows "Copied!" confirmation for 2 seconds

## Further Reduce Books Title Padding (Round 73)
- [x] Reduced BOOKS hero to pt-4 pb-2, featured section to py-2 (minimal gap between title and first book)

## Reorder Books Page Sections (Round 74)
- [x] Moved All Titles search/filter/grid section above the Featured Book section (grid now at line 157, featured at line 457)

## Back to Top Button (Round 75)
- [x] Added floating Back to Top button (gold circle, bottom-right) that fades in after 600px scroll
- [x] Smooth scroll to top on click, fade+scale transition on show/hide

## Move Imagineer to First Position in Grid (Round 76)
- [x] Move "Imagineer Your Future" to first position in the BOOKS array / grid display (also added 3D cover to grid card)

## Privacy Policy & Terms of Service Pages (Round 77)
- [x] Create Privacy Policy page (/privacy) with full legal content
- [x] Create Terms of Service page (/terms) with full legal content
- [x] Register /privacy and /terms routes in App.tsx (already registered)
- [x] Add Privacy Policy and Terms of Service links to the site footer bottom bar (already present)

## Share Button — Remove Facebook (Round 78)
- [x] Removed Facebook share option from ShareButton; dropdown now shows Twitter/X, LinkedIn, and Copy Link only

## Genre Filter Audit (Round 79)
- [x] Verified every filter pill on Books page returns at least one book result (all 5 pills working correctly — no changes needed)

## Share Button — Remove Twitter (Round 80)
- [x] Removed Twitter/X from ShareButton dropdown; dropdown now shows LinkedIn and Copy Link only

## Share Button — External Copied! Confirmation (Round 81)
- [x] Added gold Copied! badge that fades in next to the Share button for 2s after Copy Link is clicked; dropdown closes on copy

## Share Button — Remove LinkedIn (Round 82)
- [x] Removed LinkedIn from ShareButton; Share button now only offers Copy Link with Copied! confirmation

## Update Location (Round 83)
- [x] Changed "Based In" value from "United States" to "Minneapolis, Minnesota" on Contact page

## Footer Location Update (Round 84)
- [x] Added "Minneapolis, Minnesota" line to footer CONNECT section for consistency with Contact page

## Footer MapPin Icon (Round 85)
- [x] Added gold MapPin icon next to Minneapolis, Minnesota line in footer CONNECT section

## Footer Mail Icon (Round 86)
- [x] Added gold Mail icon to email line in footer CONNECT section

## Book Cover Hover Animation (Round 87)
- [x] Added hover animation to book grid cards: cover scales to 106% + brightens, card lifts 1px + gold shadow glow

## Featured Book Filter Logic Verification (Round 88)
- [x] Added Motivational filter pill; featured book (Imagineer Your Future) now appears in grid when Motivational is selected; All view keeps featured panel only

## On Grandpa's Shoulders Film Section on Landing Page (Round 89)
- [x] Uploaded On Grandpa's Shoulders image to CDN
- [x] Added film section to Home page (left: title/credits/Watch button; right: film image with gold corner accents)

## On Grandpa's Shoulders Film on Film Page (Round 90)
- [x] Uploaded OnGrandpa'sShoulders.mp4 to CDN
- [x] Added On Grandpa's Shoulders video section to Film page below existing video with title, credits, and Scene 1 label
- [x] Updated Watch the Film link on landing page to point to /film

## Film Page Cleanup (Round 91)
- [x] Removed Watch on YouTube button from Film page
- [x] Reduced padding on On Grandpa's Shoulders section from py-24 to py-10 to tighten gap between videos

## Film Page Inquiry Link (Round 92)
- [x] Made "Click to submit an inquiry" a gold clickable link to /film-inquiry on the Film page

## Watch Film Button (Round 93)
- [x] Added gold Watch Film button below On Grandpa's Shoulders video that smooth-scrolls to top of Film page

## Film Page Section Reorder (Round 94)
- [x] Moved both video sections (Film Adaptation Potential + On Grandpa's Shoulders) to top of Film page, right after the Stats Bar, before Featured Film and other sections. Removed duplicate sections from bottom.

## Film Page Stats Bar Removal (Round 95)
- [x] Removed stats bar (20+ Years in Film, 10+ Productions, 3 Award Wins, 4 Genres) from Film page

## Custom Branded Video Play Button (Round 96)
- [x] Added custom gold play button overlay to On Grandpa's Shoulders video player — gold ring, radial glow, Play Film label, hover scale + color transition, disappears on play, reappears on end

## Film Page — Remove Padding Before First Video (Round 97)
- [x] Removed all top padding between hero buttons and first video section on Film page (pt-0 on video section, pb-0 on hero, py-10 on hero content)

## Film Page — Remove Watch Film Button (Round 98)
- [x] Removed the Watch Film button from the Film page

## Landing Page — On Grandpa's Shoulders Film Image (Round 99)
- [x] On Grandpa's Shoulders film image already on landing page with Watch the Film link to /film (no changes needed)

## Hero Section — On Grandpa's Shoulders Film Poster (Round 100)
- [x] Upload film poster image to CDN
- [x] Add film poster image to the top of the hero section on Home.tsx

## Hero Poster — Watch Film Overlay Button (Round 101)
- [x] Add gold "Watch Film" button overlay centered on the film poster, linking to /film

## Move Film Poster from Home to Film Page (Round 102)
- [x] Remove film poster and Watch Film button from Home.tsx hero, restore original hero
- [x] Add film poster with Watch Film button as first graphic on Film.tsx

## Contact Tracker Database & Admin UI (Round 103)
- [x] Add contact_tracker table to Drizzle schema (all 14 fields)
- [x] Generate and apply Drizzle migration SQL
- [x] Add tRPC procedures: list, create, update, delete (admin-only)
- [x] Build /admin/contact-tracker page with full CRUD table and add/edit modal
- [x] Wire route in App.tsx and add to admin nav dropdown

## Contact Tracker CSV Export (Round 104)
- [x] Add Download CSV button to /admin/contact-tracker that exports all visible records

## Contact Tracker Status Column (Round 105)
- [x] Add status enum column to contact_tracker schema and apply migration
- [x] Update tRPC create/update procedures to accept status field
- [x] Add status badge display, inline status dropdown, and filter to admin UI
- [x] Include status in CSV export

## Contact Tracker Notes / Activity Log (Round 106)
- [x] Add contact_tracker_notes table (id, contactId FK, note text, createdAt)
- [x] Generate and apply migration SQL
- [x] Add tRPC procedures: listNotes(contactId), addNote, deleteNote (admin-only)
- [x] Add Notes panel in ContactTracker UI (slide-out or inline) with history list and add-note form

## Contact Tracker Priority Star (Round 107)
- [x] Add priority boolean column to contact_tracker schema and apply migration
- [x] Update tRPC update procedure to accept priority field
- [x] Add clickable star icon next to contact name in table row
- [x] Float starred contacts to top of table regardless of sort order

## Contact Tracker Company/Country Filter Dropdowns (Round 108)
- [x] Add companyFilter and countryFilter state
- [x] Derive unique company and country lists from loaded rows
- [x] Add Company and Country <select> dropdowns alongside search bar
- [x] Apply companyFilter and countryFilter in the filtered list logic

## Media Kit Database (Round 110)
- [ ] Add media_kit_assets table to Drizzle schema (id, title, category, description, fileUrl, fileKey, fileType, thumbnailUrl, createdAt)
- [ ] Generate and apply migration SQL
- [ ] Add tRPC procedures: list (public), create (admin), delete (admin)
- [ ] Add S3 file upload endpoint for media kit assets
- [ ] Build public Media Kit section on Media page with category filter and download buttons
- [ ] Build admin upload panel (accessible from Admin nav) to add/delete media kit assets

## Navbar Visibility Control (Admin)
- [ ] Add nav_settings table to DB schema and migrate
- [ ] Add tRPC procedures: getNavSettings, updateNavSettings
- [ ] Update Navbar to fetch and respect visibility settings
- [ ] Build /admin/nav-settings page with checkboxes per nav link
- [ ] Add Nav Settings link to admin dropdown in Navbar

## Business Proposals Form on Media Kit Page
- [ ] Add business_proposals table to DB schema and migrate
- [ ] Add tRPC procedures: submit (public), adminList, adminDelete
- [ ] Add "Business Proposals Only" form section to MediaKit.tsx page
- [ ] Add Business Proposals admin page at /admin/business-proposals
- [ ] Add Business Proposals link to admin dropdown in Navbar
- [ ] Send email notification to les@leslamotte.com on new proposal

## Nav Visibility + Business Proposals (Combined)
- [ ] Create private /proposals/pzpks2zcujnkljytrf9zl4hm page (no public nav links) for business proposals viewer
- [ ] Add nav_settings tRPC procedures (getAll, toggle)
- [ ] Build admin Nav Settings page with checkboxes for each nav item
- [ ] Create useNavVisibility hook that fetches nav settings
- [ ] Apply hook to Navbar to hide toggled-off links
- [ ] Apply hook to all site-wide buttons/links that reference togglable pages (Home CTAs, Film page, Books page, etc.)

## Private Contacts Database (Token-Gated)
- [ ] Add private_contacts table to Drizzle schema
- [ ] Generate and apply migration for private_contacts
- [ ] Add tRPC CRUD procedures for private_contacts
- [ ] Build private token-gated page at /private/contacts/[token]
- [ ] Add add/edit modal with all 13 fields
- [ ] Add delete button with confirmation dialog
- [ ] Add CSV export
- [ ] No public nav links anywhere on site

## Mobile + Cross-Browser + Nav Link Fix (Round 111)
- [x] Fix Footer links: replaced manual pushState with wouter <Link> for proper SPA navigation
- [x] Fix Navbar mobile menu: added body scroll lock, full-screen overlay, explicit close on click + scroll to top
- [x] Fix Home.tsx /film link: converted raw <a> to wouter <Link>
- [x] Fix MediaKit.tsx /contact link: converted raw <a> to wouter <Link> + added import
- [x] Fix admin/MediaKit.tsx /media-kit link: converted raw <a> to wouter <Link>
- [x] Fix Shop.tsx /#newsletter link: converted broken hash route to button that scrolls to footer
- [x] Cross-browser: replaced oklch in Tailwind arbitrary values with hex colors in Navbar.tsx
- [x] Cross-browser: replaced oklch in Tailwind arbitrary values with hex colors in Footer.tsx
- [x] Cross-browser: replaced oklch in SVG strokes with hex #d4a843 in Navbar logo
- [x] Cross-browser: replaced oklch background in mobile menu with rgba() fallback

## Nav Settings Toggle Fix (Round 112)
- [x] Fix Author toggle not working in Nav Settings admin page (DB had mismatched navKey 'author' instead of 'books')
- [x] Audit all nav toggle buttons — deleted stale 'author' and 'media' rows, verified all 10 keys match between DB, Navbar, and Footer

## Site-Wide Nav Visibility Enforcement (Round 113)
- [x] Audit all pages for links/buttons pointing to togglable routes (books, speaking, music, portfolio, radio, film, media-kit, contact, members)
- [x] Wire NavLink component into all affected pages: Home, Music, MusicStore, Portfolio, Radio, Shop, SolarTrek, Members, MediaKit, OrderSuccess, Privacy, Terms
- [x] Created reusable NavLink component that wraps wouter Link and auto-hides when the target route is toggled off

## Admin Nav Button Redesign (Round 114)
- [x] Replace "Admin" text in navbar with an "X" icon
- [x] When X is clicked, show email login prompt instead of immediate admin dropdown
- [x] Only show admin dropdown after correct admin email is entered (session persists via sessionStorage)

## Cross-Platform Compatibility Deep Fix (Round 115)
- [x] Replace all 291 inline oklch() values with hex/rgba fallbacks across 20 TSX files
- [x] Add -webkit-backdrop-filter prefix for Safari (Navbar, NewsletterPopup, Film, Portfolio)
- [x] Add iOS Safari meta tags (apple-mobile-web-app-capable, format-detection, maximum-scale=5.0)
- [x] Add -webkit-text-size-adjust, -webkit-tap-highlight-color, overscroll-behavior for iOS
- [x] Verified no CSS nesting or dvh/svh in critical paths (only in shadcn sidebar component)
- [x] Existing prefers-reduced-motion media query has -webkit- prefixed animation/transition properties
- [x] IntersectionObserver has graceful fallback for very old Safari (<12.1)
