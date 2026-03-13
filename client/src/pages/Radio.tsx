import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Radio, Mic, ExternalLink, Play, Clock, Calendar, Headphones } from "lucide-react";

const EPISODES = [
  {
    number: "EP 012",
    title: "Imagineering Your Future: Turning Vision Into Reality",
    description: "Les shares the core principles behind his Imagineer philosophy — how anyone can transform their biggest dreams into actionable plans and real-world results.",
    duration: "42 min",
    date: "Jan 2024",
    category: "Motivation",
    listenUrl: "https://www.leslamotte.com",
  },
  {
    number: "EP 011",
    title: "Faith, Music & the Creative Life",
    description: "A deep conversation about how faith shapes the creative process, from writing gospel songs to designing award-winning graphics and publishing books.",
    duration: "38 min",
    date: "Nov 2023",
    category: "Faith & Creativity",
    listenUrl: "https://www.leslamotte.com",
  },
  {
    number: "EP 010",
    title: "SolarTrek: Driving Across America on Sunshine",
    description: "Les recounts his cross-country SolarTrek journey — the planning, the challenges, the communities he met, and the message of clean energy for everyone.",
    duration: "55 min",
    date: "Sep 2023",
    category: "SolarTrek",
    listenUrl: "https://www.leslamotte.com",
  },
  {
    number: "EP 009",
    title: "Publishing Your First Book: A Step-by-Step Guide",
    description: "Les walks through the entire self-publishing process — from manuscript to printed book — drawing on his experience publishing 7 books across multiple genres.",
    duration: "47 min",
    date: "Jul 2023",
    category: "Publishing",
    listenUrl: "https://www.leslamotte.com",
  },
  {
    number: "EP 008",
    title: "The Power of Gratitude in Business and Life",
    description: "How cultivating a gratitude practice can transform your entrepreneurial mindset, improve relationships, and open unexpected doors of opportunity.",
    duration: "33 min",
    date: "May 2023",
    category: "Entrepreneurship",
    listenUrl: "https://www.leslamotte.com",
  },
  {
    number: "EP 007",
    title: "Q&A: Your Most Asked Questions Answered",
    description: "Les answers listener questions about motivation, music, writing, solar energy, and the Imagineer lifestyle. Packed with practical wisdom and personal stories.",
    duration: "50 min",
    date: "Mar 2023",
    category: "Q&A",
    listenUrl: "https://www.leslamotte.com",
  },
];

const PLATFORMS = [
  { name: "Spotify Podcasts", url: "https://open.spotify.com/search/Les%20LaMotte%20Imagineer", color: "#1DB954" },
  { name: "Apple Podcasts", url: "https://podcasts.apple.com/search?term=Les+LaMotte", color: "#9B59B6" },
  { name: "Google Podcasts", url: "https://podcasts.google.com/search/Les+LaMotte", color: "#4285F4" },
  { name: "iHeart Radio", url: "https://www.iheart.com/search/?keywords=Les+LaMotte", color: "#C6002B" },
];

const CATEGORY_COLORS: Record<string, string> = {
  "Motivation": "oklch(0.82 0.1 75)",
  "Faith & Creativity": "oklch(0.7 0.1 260)",
  "SolarTrek": "oklch(0.7 0.12 150)",
  "Publishing": "oklch(0.75 0.1 10)",
  "Entrepreneurship": "oklch(0.75 0.08 200)",
  "Q&A": "oklch(0.82 0.1 75)",
};

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("revealed"); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal();
  return <div ref={ref} className={`reveal-section ${className}`}>{children}</div>;
}

export default function RadioPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Page Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.25 0.06 260 / 0.6), transparent)",
          }}
        />
        <div className="container relative z-10 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "oklch(0.82 0.1 75 / 0.08)" }}
          >
            <Radio size={12} /> Q&A Radio
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
            Q&A RADIO
          </h1>
          <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-8" style={{ color: "var(--color-gold)" }}>
            "Real conversations about faith, creativity, and imagineering your future"
          </p>
          <p className="font-sans text-base max-w-xl mx-auto mb-10" style={{ color: "var(--color-muted)" }}>
            Join Les LaMotte for in-depth conversations, listener Q&A sessions, and inspiring stories from the front lines of the Imagineer life.
          </p>
          {/* Subscribe Platforms */}
          <div className="flex flex-wrap gap-3 justify-center">
            {PLATFORMS.map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-xs font-medium transition-all duration-200 hover:-translate-y-0.5"
                style={{ borderColor: p.color, color: p.color, background: `${p.color}11` }}
              >
                <Headphones size={12} /> {p.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured / Latest Episode */}
      <RevealSection>
        <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>Latest Episode</span>
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
            </div>
            <div
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: "var(--color-gold)", background: "var(--color-surface)" }}
            >
              <div className="grid md:grid-cols-3 gap-0">
                <div
                  className="md:col-span-1 flex items-center justify-center p-12"
                  style={{ background: "linear-gradient(135deg, oklch(0.38 0.12 10 / 0.3), oklch(0.12 0.008 60))" }}
                >
                  <div className="text-center">
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-2"
                      style={{ borderColor: "var(--color-gold)", background: "oklch(0.82 0.1 75 / 0.1)" }}
                    >
                      <Mic size={32} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                      {EPISODES[0].number}
                    </div>
                    <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted)" }}>
                      {EPISODES[0].date}
                    </div>
                  </div>
                </div>
                <div className="md:col-span-2 p-8 flex flex-col justify-center">
                  <div
                    className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-sans tracking-wide w-fit"
                    style={{ background: "oklch(0.82 0.1 75 / 0.1)", color: "var(--color-gold)", border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}
                  >
                    {EPISODES[0].category}
                  </div>
                  <h2 className="font-display text-2xl md:text-3xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
                    {EPISODES[0].title}
                  </h2>
                  <p className="font-sans text-sm leading-relaxed mb-6" style={{ color: "var(--color-muted)" }}>
                    {EPISODES[0].description}
                  </p>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 font-sans text-xs" style={{ color: "var(--color-muted)" }}>
                      <Clock size={12} /> {EPISODES[0].duration}
                    </div>
                    <a
                      href={EPISODES[0].listenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded font-sans text-sm font-semibold tracking-wide transition-all duration-200"
                      style={{ background: "var(--color-cta)", color: "#fff" }}
                    >
                      <Play size={14} fill="currentColor" /> Listen Now
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Episode Archive */}
      <section className="py-16">
        <div className="container">
          <RevealSection>
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>Episode Archive</span>
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
            </div>
          </RevealSection>

          <div className="space-y-4">
            {EPISODES.slice(1).map((ep) => (
              <RevealSection key={ep.number}>
                <div
                  className="group rounded-lg border p-6 transition-all duration-300 hover:border-[oklch(0.82_0.1_75/0.4)]"
                  style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="shrink-0 text-center sm:text-left">
                      <div className="font-display text-lg tracking-wider" style={{ color: "var(--color-gold)" }}>
                        {ep.number}
                      </div>
                      <div className="flex items-center gap-1 font-sans text-xs mt-1" style={{ color: "var(--color-muted)" }}>
                        <Calendar size={10} /> {ep.date}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-start gap-3 mb-2">
                        <h3 className="font-sans text-base font-semibold" style={{ color: "var(--color-foreground)" }}>
                          {ep.title}
                        </h3>
                        <span
                          className="shrink-0 px-2 py-0.5 rounded-full text-xs font-sans"
                          style={{
                            background: `${CATEGORY_COLORS[ep.category] ?? "var(--color-gold)"}18`,
                            color: CATEGORY_COLORS[ep.category] ?? "var(--color-gold)",
                            border: `1px solid ${CATEGORY_COLORS[ep.category] ?? "var(--color-gold)"}33`,
                          }}
                        >
                          {ep.category}
                        </span>
                      </div>
                      <p className="font-sans text-sm" style={{ color: "var(--color-muted)" }}>
                        {ep.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted)" }}>
                        <Clock size={11} /> {ep.duration}
                      </div>
                      <a
                        href={ep.listenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs font-medium transition-all duration-200 group-hover:border-[oklch(0.82_0.1_75)] group-hover:text-[oklch(0.82_0.1_75)]"
                        style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
                      >
                        <Play size={11} /> Listen
                      </a>
                    </div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Be a Guest CTA */}
      <RevealSection>
        <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container">
            <div
              className="rounded-xl border p-10 md:p-16 text-center"
              style={{
                borderColor: "var(--color-border)",
                background: "linear-gradient(135deg, oklch(0.1 0.006 60), oklch(0.08 0.004 60))",
              }}
            >
              <Mic size={40} style={{ color: "var(--color-gold)" }} className="mx-auto mb-6" />
              <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
                WANT TO BE A GUEST?
              </h2>
              <p className="font-sans text-base mb-8 max-w-xl mx-auto" style={{ color: "var(--color-muted)" }}>
                Les is always looking for inspiring guests — authors, musicians, entrepreneurs, and faith leaders who are imagineering their futures. Reach out to be considered for an upcoming episode.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200"
                  style={{ background: "var(--color-cta)", color: "#fff" }}
                >
                  <ExternalLink size={14} /> Pitch Your Story
                </Link>
                <a
                  href="mailto:les@leslamotte.com"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200"
                  style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
                >
                  Email Les Directly
                </a>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
