import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Music, Zap, Award, Star } from "lucide-react";
import ShareButton from "@/components/ShareButton";
import { useCountUp } from "@/hooks/useCountUp";

// ── Marquee items ──────────────────────────────────────────────────────────
const MARQUEE_ITEMS = [
  "★ 2007 Hollywood Music Awards — Worship Artist of the Year",
  "✦ Akademia Award Winner — June 2018",
  "★ 2019 Akademia Executive Award — Singer/Songwriter",
  "✦ ASCAP Multi-Award Winning Songwriter",
  "★ Nine Multi-Award Winning Original Songs — Sonrise A New Tomorrow",
  "✦ Speaker · Author · Designer · Imagineer",
  "★ 25 Patented Products · 36 Countries",
  "✦ SolarTrek — DIY Solar Energy Since 2010",
  "★ 2007 Hollywood Music Awards — Worship Artist of the Year",
  "✦ Akademia Award Winner — June 2018",
  "★ 2019 Akademia Executive Award — Singer/Songwriter",
  "✦ ASCAP Multi-Award Winning Songwriter",
  "★ Nine Multi-Award Winning Original Songs — Sonrise A New Tomorrow",
  "✦ Speaker · Author · Designer · Imagineer",
  "★ 25 Patented Products · 36 Countries",
  "✦ SolarTrek — DIY Solar Energy Since 2010",
];

// ── Stat items ─────────────────────────────────────────────────────────────
const STATS = [
  { target: 7,    suffix: "+",  label: "Books Published",    icon: BookOpen },
  { target: 9,    suffix: "+",  label: "Music Awards",       icon: Award },
  { target: 36,   suffix: "+",  label: "Countries Reached",  icon: Star },
  { target: 25,   suffix: "+",  label: "Patented Products",  icon: Zap },
];

// ── Featured sections ──────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: BookOpen,
    title: "Books",
    subtitle: "Imagineer Your Future & More",
    desc: "From motivational memoir to DIY solar guides and WWII history — Les's books inspire, educate, and empower readers worldwide.",
    href: "/books",
    cta: "Explore Books",
  },
  {
    icon: Music,
    title: "Music & Awards",
    subtitle: "Sonrise A New Tomorrow",
    desc: "A multi-award winning ASCAP singer/songwriter whose music has been played on radio stations around the world.",
    href: "/music",
    cta: "Hear the Music",
  },
  {
    icon: Zap,
    title: "SolarTrek",
    subtitle: "DIY Free Energy Solutions",
    desc: "Hands-on workshops and kits teaching solar-powered device building and off-grid system design since 2010.",
    href: "/solartrek",
    cta: "Discover SolarTrek",
  },
];

// ── StatCounter component ──────────────────────────────────────────────────
function StatCounter({
  target,
  suffix,
  label,
  icon: Icon,
  active,
}: {
  target: number;
  suffix: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
}) {
  const count = useCountUp(target, 1800, active);
  return (
    <div className="flex flex-col items-center text-center px-4 py-6">
      <Icon
        size={24}
        className="mb-3"
        style={{ color: "var(--color-gold)" }}
      />
      <div className="stat-number">
        {count}
        {suffix}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function Home() {
  const statsRef = useRef<HTMLDivElement | null>(null);
  const [statsActive, setStatsActive] = useState(false);

  // Set page title for SEO
  useEffect(() => {
    document.title = "Les LaMotte — Speaker, Author & Imagineer";
  }, []);

  // Reveal-on-scroll for general sections
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(
      ".reveal, .reveal-left, .reveal-right"
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Stats counter trigger
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative film-grain"
        style={{ paddingTop: "5rem" }}
      >
        {/* Hero background image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/hero-bg-SfwAXtSgVdfbb3W4fwRhZa.webp')`,
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
            backgroundRepeat: "no-repeat",
          }}
        />
        {/* Dark overlay to keep text readable */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, oklch(0.06 0.004 60 / 0.75) 0%, oklch(0.06 0.004 60 / 0.55) 40%, oklch(0.06 0.004 60 / 0.85) 100%)",
          }}
        />
        {/* Layered gradient overlays */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 100% 70% at 50% 100%, oklch(0.38 0.12 10 / 0.12) 0%, transparent 60%)",
          }}
        />

        {/* Gold horizontal accent line */}
        <div
          className="absolute left-0 right-0 pointer-events-none"
          style={{ top: "80px", height: "1px", background: "linear-gradient(90deg, transparent 0%, oklch(0.82 0.1 75 / 0.3) 30%, oklch(0.82 0.1 75 / 0.3) 70%, transparent 100%)" }}
        />

        {/* Film poster image — top of hero */}
        <div className="relative w-full group">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/on-grandpas-shoulders-poster_4ea4e996.png"
            alt="On Grandpa's Shoulders — Scene 1"
            className="w-full object-cover object-top block"
            style={{ maxHeight: "480px" }}
          />
          {/* Gradient fade at bottom of poster */}
          <div
            className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, transparent, var(--color-background))",
            }}
          />
          {/* Watch Film overlay button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Link
              href="/film"
              className="flex items-center gap-3 px-8 py-4 font-display tracking-widest text-lg uppercase transition-all duration-300"
              style={{
                border: "2px solid var(--color-gold)",
                color: "var(--color-gold)",
                background: "oklch(0.06 0.004 60 / 0.55)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                letterSpacing: "0.18em",
                boxShadow: "0 0 32px oklch(0.82 0.1 75 / 0.25), inset 0 0 16px oklch(0.82 0.1 75 / 0.05)",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "oklch(0.82 0.1 75 / 0.15)";
                el.style.boxShadow = "0 0 48px oklch(0.82 0.1 75 / 0.45), inset 0 0 24px oklch(0.82 0.1 75 / 0.1)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "oklch(0.06 0.004 60 / 0.55)";
                el.style.boxShadow = "0 0 32px oklch(0.82 0.1 75 / 0.25), inset 0 0 16px oklch(0.82 0.1 75 / 0.05)";
              }}
            >
              {/* Play icon */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
              Watch Film
            </Link>
          </div>
        </div>

        <div className="container relative z-10 py-16">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 mb-8"
              style={{ animation: "hero-fade-in 0.8s ease forwards", opacity: 0 }}
            >
              <span className="gold-badge">Speaker · Author · Designer · Imagineer</span>
            </div>

            {/* Main headline */}
            <h1
              className="font-display mb-4"
              style={{
                fontSize: "clamp(3.5rem, 10vw, 8rem)",
                lineHeight: 0.95,
                letterSpacing: "0.06em",
                color: "var(--color-foreground)",
                animation: "hero-fade-in 0.9s 0.1s ease both",
                opacity: 0,
              }}
            >
              LES{" "}
              <span style={{ color: "var(--color-gold)" }}>LA</span>MOTTE
            </h1>

            {/* Subtitle */}
            <div
              className="font-serif italic mb-6"
              style={{
                fontSize: "clamp(2.8rem, 7vw, 6rem)",
                lineHeight: 1,
                letterSpacing: "0.02em",
                color: "var(--color-gold)",
                animation: "hero-fade-in 0.9s 0.25s ease both",
                opacity: 0,
              }}
            >
              Imagineer
            </div>

            {/* Gold separator */}
            <div
              className="mx-auto mb-8"
              style={{
                width: "80px",
                height: "2px",
                background: "var(--color-gold)",
                animation: "hero-fade-in 0.9s 0.35s ease both",
                opacity: 0,
              }}
            />

            {/* Tagline */}
            <p
              className="font-sans text-lg md:text-xl mb-10 max-w-xl mx-auto"
              style={{
                color: "var(--color-muted-foreground)",
                lineHeight: 1.7,
                animation: "hero-fade-in 0.9s 0.45s ease both",
                opacity: 0,
              }}
            >
              Speaker, author, designer, and Imagineer — inspiring the world to{" "}
              <em style={{ color: "var(--color-gold-dim)", fontFamily: "var(--font-serif)" }}>
                Imagineer Your Future.
              </em>
            </p>

            {/* CTAs */}
            <div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              style={{ animation: "hero-fade-in 0.9s 0.55s ease both", opacity: 0 }}
            >
              <Link href="/books" className="btn-outline-gold">
                Explore Books <ArrowRight size={18} />
              </Link>
              <Link href="/music" className="btn-outline-gold">
                Hear the Music <ArrowRight size={18} />
              </Link>
              <ShareButton
                url="https://leslamotte.com"
                title="Les LaMotte — Speaker, Author & Imagineer"
                description="Discover the world of Les LaMotte — motivational speaker, author, designer, and Imagineer."
              />
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, transparent, var(--color-background))",
          }}
        />

        {/* Scroll indicator */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ animation: "hero-fade-in 1s 1s ease both", opacity: 0 }}
        >
          <span
            className="font-sans text-xs tracking-widest uppercase"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Scroll
          </span>
          <div
            className="w-px h-8"
            style={{
              background:
                "linear-gradient(to bottom, var(--color-gold), transparent)",
            }}
          />
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────────────────────────────────────── */}
      <section
        className="py-4 overflow-hidden border-y"
        style={{
          background: "oklch(0.08 0.005 60)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex overflow-hidden">
          <div className="marquee-track">
            {MARQUEE_ITEMS.map((item, i) => (
              <span
                key={i}
                className="font-sans text-sm font-medium shrink-0"
                style={{ color: "var(--color-gold-dim)" }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── STAT COUNTERS ────────────────────────────────────────────────── */}
      <section
        ref={statsRef}
        className="py-16 border-b"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0"
            style={{ borderColor: "var(--color-border)" }}
          >
            {STATS.map((stat) => (
              <StatCounter
                key={stat.label}
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
                icon={stat.icon}
                active={statsActive}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT (Editorial Two-Column) ─────────────────────────────────── */}
      <section className="py-24">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left — decorative offset border box */}
            <div className="reveal-left relative">
              <div
                className="relative p-8 md:p-10"
                style={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-lg)",
                }}
              >
                {/* Decorative offset border */}
                <div
                  className="absolute pointer-events-none"
                  style={{
                    inset: "-10px",
                    border: "1px solid oklch(0.82 0.1 75 / 0.35)",
                    borderRadius: "calc(var(--radius-lg) + 4px)",
                  }}
                />
                {/* Gold corner accents */}
                <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />

                <span className="gold-badge mb-6 inline-block">About Les</span>

                <h2
                  className="font-display mb-4"
                  style={{ fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--color-foreground)" }}
                >
                  SPEAKER · AUTHOR · DESIGNER · IMAGINEER
                </h2>

                <blockquote className="pull-quote mb-6">
                  "My life has certainly been surrounded by oceans of fantastic
                  friendships, business partners, and those willing to help in
                  times of life's greatest storms."
                </blockquote>

                <p
                  className="font-sans text-sm leading-relaxed mb-4"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  An outstanding motivational speaker, author, designer, and Imagineer — Les LaMotte possesses a
                  charisma all his own. An expert generalist, connector of
                  people, and multi-award winning ASCAP singer/songwriter.
                </p>

                <p
                  className="font-sans text-sm leading-relaxed"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  With overwhelming odds against him in 1996, he took his last $14
                  and leveraged it to over{" "}
                  <strong style={{ color: "var(--color-foreground)" }}>
                    $14 million in revenue
                  </strong>{" "}
                  with his Xtra Lite Displays company — 25 patented products
                  marketed to over 36 countries for 14 years.
                </p>
              </div>
            </div>

            {/* Right — text content */}
            <div className="reveal-right space-y-8">
              <div>
                <span className="gold-badge mb-4 inline-block">The Imagineer Story</span>
                <h2
                  className="font-display mb-4"
                  style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", color: "var(--color-foreground)" }}
                >
                  DISCOVER YOUR CORE PASSIONS
                </h2>
                <p
                  className="font-sans leading-relaxed"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  Les LaMotte's story is a testament to the power of vision,
                  faith, and relentless pursuit of purpose. From entrepreneur to
                  award-winning musician, from author to solar energy pioneer —
                  every chapter of his life embodies the Imagineer spirit.
                </p>
              </div>

              <div className="gold-line" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { title: "Speaker", desc: "Inspiring audiences worldwide to discover their core passions and Imagineer their future." },
                  { title: "Author", desc: "7 published books spanning motivation, solar energy, WWII history, and more." },
                  { title: "Designer", desc: "25 patented products, brand identities, and award-winning creative portfolios." },
                  { title: "Imagineer", desc: "Turning vision into reality — from $14 to $14 million, and inspiring others to do the same." },
                ].map((item) => (
                  <div key={item.title}>
                    <h4
                      className="font-display text-base mb-1"
                      style={{ color: "var(--color-gold)" }}
                    >
                      {item.title}
                    </h4>
                    <p
                      className="font-sans text-sm leading-relaxed"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <Link href="/contact" className="btn-outline-gold inline-flex">
                Book Les to Speak <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── PULL QUOTE BAND ──────────────────────────────────────────────── */}
      <section
        className="py-16 reveal"
        style={{
          background: "oklch(0.08 0.005 60)",
          borderTop: "1px solid var(--color-border)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-3xl text-center">
          <div
            className="font-serif italic mb-4"
            style={{
              fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
              color: "var(--color-gold-dim)",
              lineHeight: 1.5,
            }}
          >
            "If you can dream it, you can do it."
          </div>
          <p
            className="font-sans text-sm tracking-widest uppercase"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            — Walt Disney, Les's guiding inspiration
          </p>
        </div>
      </section>

      {/* ── FEATURED SECTIONS ────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="container">
          <div className="text-center mb-14 reveal">
            <span className="gold-badge mb-4 inline-block">Explore</span>
            <h2
              className="font-display"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}
            >
              THE WORLD OF LES LAMOTTE
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className={`dark-card reveal delay-${(i + 1) * 100}`}
                >
                  <div className="p-8">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center mb-5"
                      style={{
                        background: "oklch(0.82 0.1 75 / 0.1)",
                        border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                      }}
                    >
                      <Icon size={22} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <span
                      className="font-sans text-xs tracking-widest uppercase mb-2 block"
                      style={{ color: "var(--color-gold-dim)" }}
                    >
                      {feat.subtitle}
                    </span>
                    <h3
                      className="font-display text-2xl mb-3"
                      style={{ color: "var(--color-foreground)" }}
                    >
                      {feat.title}
                    </h3>
                    <p
                      className="font-sans text-sm leading-relaxed mb-6"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {feat.desc}
                    </p>
                    <Link
                      href={feat.href}
                      className="inline-flex items-center gap-2 font-sans text-sm font-medium transition-colors"
                      style={{ color: "var(--color-gold)" }}
                    >
                      {feat.cta} <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ON GRANDPA'S SHOULDERS FILM ─────────────────────────────── */}
      <section
        className="py-24 reveal"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left — film info */}
            <div className="reveal-left space-y-6">
              <span className="gold-badge inline-block">Now in Production</span>
              <h2
                className="font-display"
                style={{
                  fontSize: "clamp(2rem, 4vw, 3.2rem)",
                  color: "var(--color-foreground)",
                  lineHeight: 1.1,
                }}
              >
                ON GRANDPA'S{" "}
                <span style={{ color: "var(--color-gold)" }}>SHOULDERS</span>
              </h2>
              <p
                className="font-sans text-sm leading-relaxed"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <em style={{ color: "var(--color-gold-dim)" }}>Adapted from:</em>{" "}
                Les LaMotte's Book{" "}
                <strong style={{ color: "var(--color-foreground)" }}>"Imagineer Your Future"</strong>
              </p>
              <div
                className="font-sans text-sm leading-relaxed space-y-1"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <p><em style={{ color: "var(--color-gold-dim)" }}>Film by:</em></p>
                <p>Les LaMotte, Executive Director</p>
                <p>Al LaMotte, Idea &amp; Editor</p>
              </div>
              <div className="gold-line" />
              <a
                href="/film"
                className="btn-outline-gold inline-flex"
                aria-label="Watch On Grandpa's Shoulders film on the Film page"
              >
                Watch the Film <ArrowRight size={18} />
              </a>
            </div>

            {/* Right — film image */}
            <div className="reveal-right">
              <div
                className="relative overflow-hidden"
                style={{
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--color-border)",
                  boxShadow: "0 20px 60px oklch(0 0 0 / 0.5)",
                }}
              >
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/on-grandpas-shoulders-scene1_cc4c28ab.png"
                  alt="On Grandpa's Shoulders — Scene 1, adapted from Imagineer Your Future by Les LaMotte"
                  className="w-full h-auto block"
                  style={{ objectFit: "cover" }}
                />
                {/* Gold corner accents */}
                <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TAGLINE CTA ──────────────────────────────────────────────────── */}
      <section
        className="py-24 reveal"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, oklch(0.38 0.12 10 / 0.12) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container text-center max-w-2xl">
          <h2
            className="font-display mb-4"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              color: "var(--color-foreground)",
              lineHeight: 1,
            }}
          >
            IMAGINEER YOUR{" "}
            <span style={{ color: "var(--color-gold)" }}>FUTURE</span>
          </h2>
          <p
            className="font-sans mb-8"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Join thousands inspired by Les's message. Discover your core
            passions and start building the life you were designed to live.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/books" className="btn-outline-gold">
              Get the Book <ArrowRight size={18} />
            </Link>
            <Link href="/contact" className="btn-outline-gold">
              Contact Les
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
