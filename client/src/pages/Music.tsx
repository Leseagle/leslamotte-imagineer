import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Music as MusicIcon, Award, Radio, ExternalLink, Star, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

const AWARDS = [
  {
    year: "2007",
    org: "Hollywood Music Awards",
    title: "Worship Artist of the Year",
    description: "Recognized at the prestigious Hollywood Music Awards for outstanding contribution to worship music.",
  },
  {
    year: "2018",
    org: "Akademia Music Awards",
    title: "Award Winner — June 2018",
    description: "Akademia Consolidated Spin Report Award recognizing Les's music for its impact and reach.",
  },
  {
    year: "2019",
    org: "Akademia Music Awards",
    title: "Executive Award — Singer/Songwriter",
    description: "The 2019 Akademia Executive Award presented to Les LaMotte as a distinguished singer/songwriter.",
  },
  {
    year: "Ongoing",
    org: "ASCAP",
    title: "Multi-Award Winning Member",
    description: "Registered ASCAP songwriter with multiple award-winning original compositions performed worldwide.",
  },
];

const SONGS = [
  "Sonrise A New Tomorrow",
  "The Journey Home",
  "Grace Upon Grace",
  "Faithful One",
  "Morning Light",
  "Redeemed",
  "Open My Eyes",
  "Hallelujah Praise",
  "Forever Yours",
];

export default function Music() {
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
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Helmet>
        <title>Music by Les LaMotte — ASCAP Songwriter &amp; Recording Artist</title>
        <meta name="description" content="Discover the award-winning music of Les LaMotte — 9-time award-winning ASCAP songwriter, recording artist, and Q&amp;A host." />
        <link rel="canonical" href="https://leslamotte.com/music" />
      </Helmet>
      <div
        className="min-h-screen pt-20"
        style={{ background: "var(--color-background)" }}
      >
      {/* ── Page Header ── */}
      <section
        className="py-20 text-center relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.38 0.12 10 / 0.08) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">ASCAP Singer/Songwriter</span>
          <h1
            className="font-display mb-4"
            style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}
          >
            MUSIC &amp; AWARDS
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p
            className="font-sans text-base"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Multi-award winning worship music played on radio stations around the world.
          </p>
          <div className="mt-6">
            <ShareButton url="https://leslamotte.com/music" title="Music by Les LaMotte" description="Discover the award-winning music of Les LaMotte — 9-time ASCAP songwriter and recording artist." />
          </div>
        </div>
      </section>

      {/* ── Featured Album ── */}
      <section className="py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Album art */}
            <div className="reveal-left">
              <div
                className="aspect-square rounded-xl flex items-center justify-center max-w-sm mx-auto w-full relative"
                style={{
                  background: "linear-gradient(135deg, oklch(0.1 0.004 60) 0%, oklch(0.14 0.008 60) 100%)",
                  border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                  boxShadow: "0 0 60px oklch(0.82 0.1 75 / 0.1)",
                }}
              >
                {/* Decorative corner accents */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />

                <div className="text-center p-8">
                  <MusicIcon size={56} style={{ color: "var(--color-gold)", margin: "0 auto 1.5rem" }} />
                  <div
                    className="font-display text-2xl mb-1"
                    style={{ color: "var(--color-gold)" }}
                  >
                    SONRISE
                  </div>
                  <div
                    className="font-serif italic text-lg mb-3"
                    style={{ color: "var(--color-foreground)" }}
                  >
                    A New Tomorrow
                  </div>
                  <div
                    className="font-sans text-sm"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    Les LaMotte
                  </div>
                  <div className="mt-4 flex justify-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="oklch(0.82 0.1 75)" style={{ color: "var(--color-gold)" }} />
                    ))}
                  </div>
                  <div className="gold-badge mt-4 inline-block">9 Award-Winning Songs</div>
                </div>
              </div>
            </div>

            {/* Album details */}
            <div className="reveal-right space-y-6">
              <span className="gold-badge">Featured Album</span>
              <h2
                className="font-display"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--color-foreground)" }}
              >
                SONRISE A NEW TOMORROW
              </h2>
              <blockquote className="pull-quote">
                "Nine Multi Award Winning Original Songs — a journey of faith,
                hope, and redemption."
              </blockquote>
              <p
                className="font-sans text-sm leading-relaxed"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les's music blends soulful sound, powerful lyrics, and
                purpose-driven creativity. His faith in Christ has enhanced
                every note — giving audiences an appreciation for God's
                creation and His redemption.
              </p>
              <p
                className="font-sans text-sm leading-relaxed"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                The album has been played on worldwide radio stations and
                recognized by the Hollywood Music Awards and Akademia Music
                Awards.
              </p>
              <NavLink
                href="/music-store"
                className="btn-outline-gold inline-flex"
              >
                Listen &amp; Learn More <ArrowRight size={16} />
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── Song List ── */}
      <section
        className="py-16"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div className="reveal mb-10 text-center">
            <span className="gold-badge mb-4 inline-block">Track Listing</span>
            <h2
              className="font-display"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--color-foreground)" }}
            >
              ORIGINAL SONGS
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-3xl mx-auto">
            {SONGS.map((song, i) => (
              <div
                key={song}
                className={`reveal delay-${Math.min((i % 5 + 1) * 100, 500)} hover-lift flex items-center gap-3 p-4 rounded-lg`}
                style={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                }}
              >
                <span
                  className="font-display text-2xl w-8 text-center shrink-0"
                  style={{ color: "var(--color-gold-dim)" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className="font-sans text-sm font-medium"
                  style={{ color: "var(--color-foreground)" }}
                >
                  {song}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Awards ── */}
      <section className="py-20">
        <div className="container">
          <div className="reveal text-center mb-12">
            <span className="gold-badge mb-4 inline-block">Recognition</span>
            <h2
              className="font-display"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}
            >
              AWARDS &amp; HONORS
            </h2>
            <div className="gold-line mx-auto mt-4" style={{ width: "60px" }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AWARDS.map((award, i) => (
              <div
                key={award.title}
                className={`dark-card reveal delay-${Math.min((i + 1) * 100, 400)} p-6`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 hover-scale"
                    style={{
                      background: "oklch(0.82 0.1 75 / 0.1)",
                      border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                    }}
                  >
                    <Award size={22} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="gold-badge">{award.year}</span>
                    </div>
                    <div
                      className="font-sans text-xs tracking-widest uppercase mb-1"
                      style={{ color: "var(--color-gold-dim)" }}
                    >
                      {award.org}
                    </div>
                    <h3
                      className="font-display text-lg mb-2"
                      style={{ color: "var(--color-foreground)" }}
                    >
                      {award.title}
                    </h3>
                    <p
                      className="font-sans text-sm leading-relaxed"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {award.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Radio & Broadcast ── */}
      <section
        className="py-16 reveal"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="gold-badge mb-4 inline-block">Worldwide Reach</span>
              <h2
                className="font-display mb-4"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--color-foreground)" }}
              >
                RADIO &amp; BROADCAST
              </h2>
              <p
                className="font-sans text-sm leading-relaxed mb-4"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les's music is being played on worldwide radio stations. Let
                your friends know where to go in their city or country around
                the world!
              </p>
              <p
                className="font-sans text-sm leading-relaxed"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les has been featured in interviews including the{" "}
                <strong style={{ color: "var(--color-foreground)" }}>
                  MARQUIX Global Network, Los Angeles
                </strong>{" "}
                and{" "}
                <strong style={{ color: "var(--color-foreground)" }}>
                  "Innovations and More" from the UK
                </strong>
                .
              </p>
            </div>
            <div className="flex flex-col gap-4">
              {[
                { icon: Radio, label: "Worldwide Radio Play", desc: "Music broadcast across multiple countries and continents." },
                { icon: Music, label: "MARQUIX Global Network", desc: "Featured interview and performance, Los Angeles." },
                { icon: ExternalLink, label: "Innovations and More (UK)", desc: "International interview featuring the Imagineer Your Future book." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-4 p-4 rounded-lg"
                    style={{
                      background: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <Icon size={20} style={{ color: "var(--color-gold)", flexShrink: 0 }} />
                    <div>
                      <div
                        className="font-sans text-sm font-semibold"
                        style={{ color: "var(--color-foreground)" }}
                      >
                        {item.label}
                      </div>
                      <div
                        className="font-sans text-xs"
                        style={{ color: "var(--color-muted-foreground)" }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Songbook CTA ── */}
      <section
        className="py-16 text-center reveal"
        style={{ borderTop: "1px solid var(--color-border)" }}
      >
        <div className="container max-w-xl">
          <h3
            className="font-display text-3xl mb-4"
            style={{ color: "var(--color-foreground)" }}
          >
            GET THE SONGBOOK
          </h3>
          <p
            className="font-sans text-sm mb-6"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            The official Sonrise A New Tomorrow songbook — lyrics, chord charts,
            and the stories behind the music.
          </p>
          <NavLink href="/books" className="btn-outline-gold inline-flex">
            View All Books
          </NavLink>
        </div>
      </section>
      </div>
    </>
  );
}
