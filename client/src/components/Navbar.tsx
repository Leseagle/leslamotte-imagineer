import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Shield, ChevronDown, Mail, InboxIcon, BookOpen, Film as FilmIcon, ShoppingBag } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

const NAV_LINKS = [
  { label: "Home",        href: "/" },
  { label: "Speaking",    href: "/speaking" },
  { label: "Author",      href: "/books" },
  { label: "Music",       href: "/music" },
  { label: "Portfolio",   href: "/portfolio" },
  { label: "Media",       href: "/radio" },
  { label: "Film",        href: "/film" },
  { label: "Contact",     href: "/contact" },
  { label: "Members",     href: "/members" },
];

// CSS-variable-based class helpers — no inline oklch, safe in all browsers
const navLinkClass = (isActive: boolean) =>
  `relative px-3 py-2 font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
    isActive ? "nav-link-active" : "nav-link-idle"
  }`;

const mobileNavLinkClass = (isActive: boolean) =>
  `block px-3 py-3 font-sans text-sm font-medium tracking-wide rounded transition-colors ${
    isActive ? "nav-link-active nav-link-active-bg" : "nav-link-idle nav-link-idle-hover"
  }`;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [location] = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const adminRef = useRef<HTMLLIElement>(null);

  // Close admin dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) {
        setAdminOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <nav className={`navbar ${scrolled ? "navbar-solid" : "navbar-transparent"}`}>
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div
            className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 nav-logo-glow"
            style={{ borderColor: "var(--color-gold)" }}
          >
            {/* Vitruvian Man SVG logo — hex colours for universal SVG attribute support */}
            <svg
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7"
            >
              <circle cx="20" cy="8" r="3" stroke="#d4a843" strokeWidth="1.2" fill="none"/>
              <line x1="20" y1="11" x2="20" y2="26" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="11" y1="16" x2="29" y2="16" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="20" y1="26" x2="13" y2="36" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="20" y1="26" x2="27" y2="36" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="11" y1="14" x2="20" y2="18" stroke="#d4a843" strokeWidth="0.8" opacity="0.5"/>
              <line x1="29" y1="14" x2="20" y2="18" stroke="#d4a843" strokeWidth="0.8" opacity="0.5"/>
            </svg>
          </div>
          <div className="hidden sm:block">
            <div
              className="font-display text-lg md:text-xl leading-none tracking-widest"
              style={{ color: "var(--color-foreground)" }}
            >
              LES LAMOTTE
            </div>
            <div
              className="font-serif italic text-xs md:text-sm leading-none mt-0.5"
              style={{ color: "var(--color-gold)" }}
            >
              Imagineer
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <ul className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {isAdmin && (
            <li ref={adminRef} className="relative">
              <button
                onClick={() => setAdminOpen((o) => !o)}
                className={`${navLinkClass(location.startsWith("/admin"))} flex items-center gap-1.5`}
              >
                <Shield size={13} />
                Admin
                <ChevronDown size={11} className={`transition-transform ${adminOpen ? "rotate-180" : ""}`} />
                {location.startsWith("/admin") && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-px"
                    style={{ background: "var(--color-gold)" }}
                  />
                )}
              </button>
              {adminOpen && (
                <div
                  className="absolute top-full left-0 mt-1 w-52 rounded border py-1 z-50 nav-dropdown"
                >
                  <Link
                    href="/admin/subscribers"
                    onClick={() => setAdminOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/subscribers" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/subscribers" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Mail size={13} /> Newsletter Subscribers
                  </Link>
                  <Link
                    href="/admin/contact"
                    onClick={() => setAdminOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/contact" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/contact" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <InboxIcon size={13} /> Contact Submissions
                  </Link>
                  <Link
                    href="/admin/blog"
                    onClick={() => setAdminOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location.startsWith("/admin/blog") ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location.startsWith("/admin/blog") ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <BookOpen size={13} /> Blog Posts
                  </Link>
                  <Link
                    href="/admin/film-inquiries"
                    onClick={() => setAdminOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/film-inquiries" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/film-inquiries" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <FilmIcon size={13} /> Film Inquiries
                  </Link>
                </div>
              )}
            </li>
          )}
          {NAV_LINKS.map((link) => {
            const isActive = location === link.href;
            return (
              <li key={link.href}>
                <Link href={link.href} className={navLinkClass(isActive)}>
                  {link.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-px"
                      style={{ background: "var(--color-gold)" }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
          {user && (
            <li>
              <Link
                href="/orders"
                className={`${navLinkClass(location === "/orders")} flex items-center gap-1.5`}
              >
                <ShoppingBag size={13} />
                Orders
                {location === "/orders" && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-px"
                    style={{ background: "var(--color-gold)" }}
                  />
                )}
              </Link>
            </li>
          )}
        </ul>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden p-2 rounded transition-colors"
          style={{ color: "var(--color-foreground)" }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="lg:hidden border-t nav-mobile-menu"
          style={{ borderColor: "var(--color-border)" }}
        >
          <ul className="container py-4 flex flex-col gap-1">
            {isAdmin && (
              <li>
                <Link
                  href="/admin/subscribers"
                  className={`flex items-center gap-2 ${mobileNavLinkClass(location === "/admin/subscribers")}`}
                >
                  <Shield size={14} /> Admin
                </Link>
              </li>
            )}
            {NAV_LINKS.map((link) => {
              const isActive = location === link.href;
              return (
                <li key={link.href}>
                  <Link href={link.href} className={mobileNavLinkClass(isActive)}>
                    {link.label}
                  </Link>
                </li>
              );
            })}
            {user && (
              <li>
                <Link
                  href="/orders"
                  className={`flex items-center gap-2 ${mobileNavLinkClass(location === "/orders")}`}
                >
                  <ShoppingBag size={14} /> My Orders
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}
