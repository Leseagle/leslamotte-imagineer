import { Link } from "wouter";
import NewsletterSignup from "./NewsletterSignup";

const FOOTER_LINKS = [
  { label: "Home",           href: "/" },
  { label: "Books",          href: "/books" },
  { label: "Music & Awards", href: "/music" },
  { label: "Music Store",    href: "/music-store" },
  { label: "Q&A Radio",      href: "/radio" },
  { label: "Portfolio",      href: "/portfolio" },
  { label: "SolarTrek",      href: "/solartrek" },
  { label: "Film",           href: "/film" },
  { label: "Shop",           href: "/shop" },
  { label: "Blog",           href: "/blog" },
  { label: "Speaking",       href: "/speaking" },
  { label: "Contact",        href: "/contact" },
  { label: "Members",        href: "/members" },
];

export default function Footer() {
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

        {/* 3-column grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div
              className="font-display text-2xl tracking-widest mb-1"
              style={{ color: "var(--color-foreground)" }}
            >
              LES LAMOTTE
            </div>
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
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-sans text-sm transition-colors duration-200 hover:text-[color:var(--color-gold)]"
                    style={{ color: "var(--color-muted-foreground)" }}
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
                className="font-sans text-sm"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <a
                  href="mailto:les@leslamotte.com"
                  className="hover:text-[color:var(--color-gold)] transition-colors"
                >
                  les@leslamotte.com
                </a>
              </p>
              <p
                className="font-sans text-sm"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <a
                  href="https://www.leslamotte.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[color:var(--color-gold)] transition-colors"
                >
                  leslamotte.com
                </a>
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
          <div className="flex flex-wrap items-center gap-4 justify-center sm:justify-end">
            <Link
              href="/privacy"
              className="font-sans text-xs hover:text-[color:var(--color-gold)] transition-colors"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Privacy Policy
            </Link>
            <span style={{ color: "var(--color-border)" }}>|</span>
            <Link
              href="/terms"
              className="font-sans text-xs hover:text-[color:var(--color-gold)] transition-colors"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Terms of Service
            </Link>
            <span style={{ color: "var(--color-border)" }}>|</span>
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
