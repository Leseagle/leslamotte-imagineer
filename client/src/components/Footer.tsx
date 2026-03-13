import { Link } from "wouter";

const FOOTER_LINKS = [
  { label: "Home",           href: "/" },
  { label: "Books",          href: "/books" },
  { label: "Music & Awards", href: "/music" },
  { label: "Portfolio",      href: "/portfolio" },
  { label: "SolarTrek",      href: "/solartrek" },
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
        background: "oklch(0.04 0.003 60)",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Gold line top */}
      <div className="gold-line" />

      <div className="container py-12">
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
                    className="font-sans text-sm transition-colors duration-200 hover:text-[oklch(0.82_0.1_75)]"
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
                  href="mailto:gs@safarilegacy.org"
                  className="hover:text-[oklch(0.82_0.1_75)] transition-colors"
                >
                  gs@safarilegacy.org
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
                  className="hover:text-[oklch(0.82_0.1_75)] transition-colors"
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
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderColor: "var(--color-border)" }}
        >
          <p
            className="font-sans text-xs"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            © {new Date().getFullYear()} Les LaMotte · Imagineer. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="font-sans text-xs hover:text-[oklch(0.82_0.1_75)] transition-colors"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Privacy Policy
            </Link>
            <span style={{ color: "var(--color-border)" }}>|</span>
            <Link
              href="/terms"
              className="font-sans text-xs hover:text-[oklch(0.82_0.1_75)] transition-colors"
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
