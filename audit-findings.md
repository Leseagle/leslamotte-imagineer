# Link & Cross-Browser Audit Findings

## Fixed Issues

### Navigation (Navbar + Footer)
1. **Footer links used manual pushState** - Replaced with wouter `<Link>` for proper SPA navigation
2. **Navbar mobile menu** - Added body scroll lock, fixed positioning for full-screen overlay, explicit `onClick={handleNavClick}` to close menu + scroll to top
3. **Desktop nav links** - Added `onClick={() => window.scrollTo({ top: 0 })}` for scroll-to-top on navigation

### Broken Internal Links (raw `<a>` instead of wouter `<Link>`)
1. Home.tsx line 603 - `/film` link was raw `<a>` → converted to `<Link>`
2. MediaKit.tsx line 177 - `/contact` link was raw `<a>` → converted to `<Link>` + added import
3. admin/MediaKit.tsx line 98 - `/media-kit` link was raw `<a>` → converted to `<Link>`
4. Shop.tsx line 332 - `/#newsletter` was a broken hash route → converted to button that scrolls to footer

### Dead External Links
1. Radio.tsx - Google Podcasts (shut down 2024) → replaced with YouTube

## Cross-Browser Compatibility Status

### oklch Usage
- **CSS variables in index.css**: Already has RGB fallbacks in `:root` + oklch override in `@supports (color: oklch(0 0 0))`
- **Tailwind arbitrary values** (e.g., `text-[oklch(0.82_0.1_75)]`): These are used in Navbar, Footer, and several pages. Tailwind 4 compiles these to CSS that uses oklch directly. Safari 16.4+ supports oklch. Older Safari will see transparent/default colors for these hover states.
- **Inline styles with oklch**: Used in admin pages (AdminBlog, AdminBlogEditor). These are admin-only so less critical.

### Verdict on oklch in Tailwind classes
- The affected elements are primarily hover states and active indicators in the Navbar/Footer
- Safari 16.4+ (released March 2023) supports oklch - covers 95%+ of Safari users
- The admin pages are only used by Les himself, so browser support there is less critical
- For the public-facing Navbar/Footer, the oklch values in Tailwind classes should be replaced with hex fallbacks for maximum compatibility

### Other Cross-Browser Items Already Handled
- `-webkit-backdrop-filter` alongside `backdrop-filter` ✓
- `-webkit-transform` alongside `transform` ✓
- `-webkit-animation` alongside `animation` ✓
- `-webkit-appearance` alongside `appearance` ✓
- `aspect-ratio` fallback with `@supports not` ✓
- `-moz-osx-font-smoothing` alongside `-webkit-font-smoothing` ✓
- `-moz-selection` alongside `::selection` ✓
