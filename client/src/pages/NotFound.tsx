import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page Not Found — Les LaMotte</title>
        <meta name="description" content="The page you were looking for could not be found. Return to the Les LaMotte homepage." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div
        className="min-h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden"
        style={{ background: "var(--color-background)" }}
      >
        {/* Subtle background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(107,26,36,0.15), transparent)",
          }}
        />

        <div className="relative z-10 max-w-lg mx-auto">
          {/* 404 number */}
          <div
            className="font-display text-[10rem] md:text-[14rem] leading-none tracking-widest select-none"
            style={{ color: "var(--color-gold)", opacity: 0.18 }}
            aria-hidden="true"
          >
            404
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center gap-4 -mt-8 mb-8">
            <div className="h-px w-16" style={{ background: "var(--color-gold)" }} />
            <span
              className="font-sans text-xs tracking-widest uppercase"
              style={{ color: "var(--color-gold)" }}
            >
              Page Not Found
            </span>
            <div className="h-px w-16" style={{ background: "var(--color-gold)" }} />
          </div>

          <h1
            className="font-display text-3xl md:text-4xl tracking-wider mb-4"
            style={{ color: "var(--color-foreground)" }}
          >
            LOST YOUR WAY?
          </h1>

          <p
            className="font-serif italic text-lg mb-10"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            "Every great journey has a wrong turn or two. Let's get you back on track."
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/">
              <button className="btn-outline-gold px-8 py-3 text-sm">
                <Home size={14} />
                Return Home
              </button>
            </Link>
            <button
              className="btn-outline-gold px-8 py-3 text-sm"
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={14} />
              Go Back
            </button>
          </div>

          {/* Quick nav links */}
          <div className="mt-12 pt-8 border-t" style={{ borderColor: "var(--color-border)" }}>
            <p
              className="font-sans text-xs tracking-widest uppercase mb-5"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Popular Pages
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                { label: "Speaking", href: "/speaking" },
                { label: "Books", href: "/books" },
                { label: "Music", href: "/music" },
                { label: "Film", href: "/film" },
                { label: "Portfolio", href: "/portfolio" },
                { label: "Contact", href: "/contact" },
              ].map((link) => (
                <Link key={link.href} href={link.href}>
                  <span
                    className="font-sans text-xs px-3 py-1.5 rounded-full border transition-colors duration-200 cursor-pointer hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-muted-foreground)",
                    }}
                  >
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
