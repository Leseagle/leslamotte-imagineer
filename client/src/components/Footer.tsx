import NewsletterSignup from "./NewsletterSignup";
import { MapPin, Mail } from "lucide-react";
import { useNavVisibility } from "@/hooks/useNavVisibility";
import { Link } from "wouter";

const FOOTER_LINKS = [
  { label: "Home",           href: "/",           navKey: "home" },
  { label: "Books",          href: "/books",       navKey: "books" },
  { label: "Music & Awards", href: "/music",       navKey: "music" },
  { label: "Music Store",    href: "/music-store", navKey: "music-store" },
  { label: "Q&A",            href: "/radio",       navKey: "radio" },
  { label: "Portfolio",      href: "/portfolio",   navKey: "portfolio" },
  { label: "SolarTrek",      href: "/solartrek",   navKey: "solartrek" },
  { label: "Film",           href: "/film",        navKey: "film" },
  { label: "Shop",           href: "/shop",        navKey: "shop" },
  { label: "Blog",           href: "/blog",        navKey: "blog" },
  { label: "Speaking",       href: "/speaking",    navKey: "speaking" },
  { label: "Contact",        href: "/contact",     navKey: "contact" },
  { label: "Members",        href: "/members",     navKey: "members" },
];

export default function Footer({ hideNewsletter = false }: { hideNewsletter?: boolean } = {}) {
  const { isVisible } = useNavVisibility();
  const visibleLinks = FOOTER_LINKS.filter(link => isVisible(link.navKey));

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer
      className="border-t"
      style={{
        background: "#080706",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Gold line top */}
      <div className="gold-line" />

      <div className="container py-12 space-y-10">

        {/* Newsletter signup — full width above the columns */}
        {!hideNewsletter && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-center pb-10 border-b" style={{ borderColor: "var(--color-border)" }}>
          <div className="lg:col-span-2">
            <h3
              className="font-display text-2xl mb-2"
              style={{ color: "var(--color-foreground)" }}
            >
              STAY IN THE{" "}
              <span style={{ color: "var(--color-gold)" }}>LOOP</span>
            </h3>
            <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
              New books, music releases, speaking events, and exclusive Imagineer content — delivered straight to your inbox. No spam, ever.
            </p>
          </div>
          <div className="lg:col-span-3">
            <NewsletterSignup />
          </div>
        </div>
        )}

        {/* 3-column grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <Link
              href="/"
              onClick={scrollTop}
              className="block font-display text-2xl tracking-widest mb-1 hover:opacity-80 transition-opacity"
              style={{ color: "var(--color-foreground)" }}
            >
              LES LAMOTTE
            </Link>
            <div
              className="font-serif italic text-base mb-4"
              style={{ color: "var(--color-gold)" }}
            >
              Imagineer
            </div>
            <p
              className="font-sans text-sm leading-relaxed"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Author · Musician · Designer · Innovator
              <br />
              Inspiring people to discover their core passions.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4
              className="font-display text-sm tracking-widest mb-4"
              style={{ color: "var(--color-gold)" }}
            >
              NAVIGATE
            </h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4">
              {visibleLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={scrollTop}
                    className="font-sans text-sm transition-colors duration-200 cursor-pointer"
                    style={{ color: "var(--color-muted-foreground)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a843"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-muted-foreground)"; }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              className="font-display text-sm tracking-widest mb-4"
              style={{ color: "var(--color-gold)" }}
            >
              CONNECT
            </h4>
            <div className="space-y-2">
              <p
                className="font-sans text-sm flex items-center gap-1.5"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <Mail size={13} style={{ color: "var(--color-gold)", flexShrink: 0 }} />
                <a
                  href="mailto:les@leslamotte.com"
                  className="transition-colors"
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a843"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "inherit"; }}
                >
                  les@leslamotte.com
                </a>
              </p>
              <p
                className="font-sans text-sm"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <a
                  href="https://leslamotte.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors"
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a843"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "inherit"; }}
                >
                  leslamotte.com
                </a>
              </p>
              <p
                className="font-sans text-sm flex items-center gap-1.5"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <MapPin size={13} style={{ color: "var(--color-gold)", flexShrink: 0 }} />
                Minneapolis, Minnesota
              </p>
            </div>
            <blockquote className="mt-6 pull-quote text-sm">
              "Imagineer Your Future!"
            </blockquote>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderColor: "var(--color-border)" }}
        >
          <p
            className="font-sans text-xs"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            © {new Date().getFullYear()} Les LaMotte · Imagineer. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 justify-center sm:justify-end">
            <div className="flex items-center gap-3">
              <Link
                href="/privacy"
                onClick={scrollTop}
                className="font-sans text-xs transition-colors cursor-pointer"
                style={{ color: "var(--color-muted-foreground)" }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a843"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-muted-foreground)"; }}
              >
                Privacy Policy
              </Link>
              <span style={{ color: "var(--color-border)" }}>|</span>
              <Link
                href="/terms"
                onClick={scrollTop}
                className="font-sans text-xs transition-colors cursor-pointer"
                style={{ color: "var(--color-muted-foreground)" }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a843"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-muted-foreground)"; }}
              >
                Terms of Service
              </Link>
            </div>
            <p
              className="font-sans text-xs"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              ASCAP · Multi-Award Winning Singer/Songwriter
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
