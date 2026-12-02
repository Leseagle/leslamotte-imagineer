import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";
import { Radio, Mic, ExternalLink, Play, Clock, Calendar, Headphones, ChevronDown } from "lucide-react";

const EPISODES = [
  {
    number: "EP 012",
    title: "Imagineering Your Future: Turning Vision Into Reality",
    description: "Les shares the core principles behind his Imagineer philosophy — how anyone can transform their biggest dreams into actionable plans and real-world results.",
    duration: "42 min",
    date: "Jan 2024",
    category: "Motivation",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 011",
    title: "Faith, Music & the Creative Life",
    description: "A deep conversation about how faith shapes the creative process, from writing gospel songs to designing award-winning graphics and publishing books.",
    duration: "38 min",
    date: "Nov 2023",
    category: "Faith & Creativity",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 010",
    title: "SolarTrek: Driving Across America on Sunshine",
    description: "Les recounts his cross-country SolarTrek journey — the planning, the challenges, the communities he met, and the message of clean energy for everyone.",
    duration: "55 min",
    date: "Sep 2023",
    category: "SolarTrek",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 009",
    title: "Publishing Your First Book: A Step-by-Step Guide",
    description: "Les walks through the entire self-publishing process — from manuscript to printed book — drawing on his experience publishing 7 books across multiple genres.",
    duration: "47 min",
    date: "Jul 2023",
    category: "Publishing",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 008",
    title: "The Power of Gratitude in Business and Life",
    description: "How cultivating a gratitude practice can transform your entrepreneurial mindset, improve relationships, and open unexpected doors of opportunity.",
    duration: "33 min",
    date: "May 2023",
    category: "Entrepreneurship",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 007",
    title: "Q&A: Your Most Asked Questions Answered",
    description: "Les answers listener questions about motivation, music, writing, solar energy, and the Imagineer lifestyle. Packed with practical wisdom and personal stories.",
    duration: "50 min",
    date: "Mar 2023",
    category: "Q&A",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 006",
    title: "Designing a Life Worth Living",
    description: "Les applies his graphic design principles to life architecture — how intentional design thinking can reshape your career, relationships, and daily habits.",
    duration: "44 min",
    date: "Jan 2023",
    category: "Motivation",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 005",
    title: "Music as Ministry: The Gospel of Sound",
    description: "An intimate look at how Les uses music as a vehicle for ministry — the songwriting process, performing for thousands, and the spiritual weight of every lyric.",
    duration: "41 min",
    date: "Nov 2022",
    category: "Faith & Creativity",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 004",
    title: "Electric Vehicles & the Future of Clean Energy",
    description: "Les dives into the EV revolution, what it means for everyday Americans, and how his SolarTrek experience changed his perspective on energy independence.",
    duration: "36 min",
    date: "Sep 2022",
    category: "SolarTrek",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 003",
    title: "The Entrepreneur's Mindset: Risk, Resilience & Reward",
    description: "From graphic design studio to published author and motivational speaker — Les traces his entrepreneurial journey and the mindset shifts that made it possible.",
    duration: "52 min",
    date: "Jul 2022",
    category: "Entrepreneurship",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 002",
    title: "Writing Your Story Before It Writes You",
    description: "Why every person has a book inside them, how to find your unique voice, and the practical steps Les took to go from idea to published author seven times over.",
    duration: "39 min",
    date: "May 2022",
    category: "Publishing",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    number: "EP 001",
    title: "Welcome to Q&A — The Imagineer Pilot",
    description: "The very first episode: Les introduces himself, the show's mission, and what it means to be an Imagineer. A foundational listen for every new follower.",
    duration: "28 min",
    date: "Mar 2022",
    category: "Motivation",
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
];

const EPISODES_PER_PAGE = 4;

const PLATFORMS = [
  { name: "Spotify Podcasts", url: "https://open.spotify.com/search/Les%20LaMotte%20Imagineer", color: "#1DB954" },
  { name: "Apple Podcasts", url: "https://podcasts.apple.com/search?term=Les+LaMotte", color: "#9B59B6" },
  { name: "YouTube", url: "https://www.youtube.com/@LesLaMotte", color: "#FF0000" },
  { name: "iHeart Radio", url: "https://www.iheart.com/search/?keywords=Les+LaMotte", color: "#C6002B" },
];

// Fallback RGB colors for Safari < 16.4
const CATEGORY_COLORS_RGB: Record<string, string> = {
  "Motivation": "#d4a843",
  "Faith & Creativity": "#7b6bb5",
  "SolarTrek": "#4aad7a",
  "Publishing": "#c4614a",
  "Entrepreneurship": "#5a9ab5",
  "Q&A": "#d4a843",
};

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("revealed");
      return;
    }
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

function EpisodeCard({ ep }: { ep: typeof EPISODES[0] }) {
  const categoryColorRgb = CATEGORY_COLORS_RGB[ep.category] ?? "#d4a843";

  return (
    <div
      className="group rounded-lg border p-6 transition-all duration-300"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(212, 168, 67, 0.4)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border)";
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="shrink-0 text-center sm:text-left">
          <div className="font-display text-lg tracking-wider" style={{ color: "var(--color-gold)" }}>
            {ep.number}
          </div>
          <div className="flex items-center gap-1 font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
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
                background: `${categoryColorRgb}18`,
                color: categoryColorRgb,
                border: `1px solid ${categoryColorRgb}33`,
              }}
            >
              {ep.category}
            </span>
          </div>
          <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
            {ep.description}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
            <Clock size={11} /> {ep.duration}
          </div>
          <a
            href={ep.listenUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs font-medium transition-all duration-200"
            style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.borderColor = "var(--color-gold)";
              el.style.color = "var(--color-gold)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.borderColor = "var(--color-border)";
              el.style.color = "var(--color-muted-foreground)";
            }}
          >
            <Play size={11} /> Listen
          </a>
        </div>
      </div>
    </div>
  );
}

export default function RadioPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Include all published episodes (EP 012 through EP 001) so archive totals match EP 012
  const archiveEpisodes = EPISODES;
  const [visibleCount, setVisibleCount] = useState(EPISODES_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const sortedEpisodes = sortOrder === "latest"
    ? [...archiveEpisodes]
    : [...archiveEpisodes].reverse();
  const visibleEpisodes = sortedEpisodes.slice(0, visibleCount);
  const hasMore = visibleCount < sortedEpisodes.length;
  const remaining = sortedEpisodes.length - visibleCount;

  function handleLoadMore() {
    setIsLoading(true);
    // Simulate a brief loading delay for perceived performance
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + EPISODES_PER_PAGE, archiveEpisodes.length));
      setIsLoading(false);
      // Scroll smoothly to the load-more button after new items appear
      setTimeout(() => {
        loadMoreRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }, 300);
  }

  return (
    <>
      <Helmet>
        <title>Q&amp;A — Les LaMotte Media &amp; Press</title>
        <meta name="description" content="Listen to Q&amp;A with Les LaMotte — candid conversations on faith, creativity, entrepreneurship, and living a purpose-driven life." />
        <link rel="canonical" href="https://leslamotte.com/radio" />
      </Helmet>
      <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Page Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(123, 107, 181, 0.6), transparent)",
          }}
        />
        <div className="container relative z-10 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "rgba(212, 168, 67, 0.08)" }}
          >
            <Radio size={12} /> Q&A
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
            Q&A RADIO
          </h1>
          <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-8" style={{ color: "var(--color-gold)" }}>
            "Real conversations about faith, creativity, and imagineering your future"
          </p>
          <p className="font-sans text-base max-w-xl mx-auto mb-10" style={{ color: "var(--color-muted-foreground)" }}>
            Join Les LaMotte for in-depth conversations, listener Q&A sessions, and inspiring stories from the front lines of the Imagineer life.
          </p>
          {/* Subscribe Platforms */}
          <div className="flex flex-wrap gap-3 justify-center mb-6">
            <ShareButton
              url="https://leslamotte.com/radio"
              title="Q&A — Les LaMotte"
              description="Candid conversations on faith, creativity, entrepreneurship, and living a purpose-driven life."
            />
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {PLATFORMS.map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-xs font-medium transition-all duration-200"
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
                  style={{ background: "linear-gradient(135deg, rgba(97, 30, 30, 0.3), rgba(18, 15, 12, 1))" }}
                >
                  <div className="text-center">
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-2"
                      style={{ borderColor: "var(--color-gold)", background: "rgba(212, 168, 67, 0.1)" }}
                    >
                      <Mic size={32} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                      {EPISODES[0].number}
                    </div>
                    <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
                      {EPISODES[0].date}
                    </div>
                  </div>
                </div>
                <div className="md:col-span-2 p-8 flex flex-col justify-center">
                  <div
                    className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-sans tracking-wide w-fit"
                    style={{ background: "rgba(212, 168, 67, 0.1)", color: "var(--color-gold)", border: "1px solid rgba(212, 168, 67, 0.3)" }}
                  >
                    {EPISODES[0].category}
                  </div>
                  <h2 className="font-display text-2xl md:text-3xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
                    {EPISODES[0].title}
                  </h2>
                  <p className="font-sans text-sm leading-relaxed mb-6" style={{ color: "var(--color-muted-foreground)" }}>
                    {EPISODES[0].description}
                  </p>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                      <Clock size={12} /> {EPISODES[0].duration}
                    </div>
                    <a
                      href={EPISODES[0].listenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-gold px-6 py-2"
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
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>Episode Archive</span>
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
            </div>
            {/* Sort controls */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <button
                onClick={() => { setSortOrder("latest"); setVisibleCount(EPISODES_PER_PAGE); }}
                className={sortOrder === "latest" ? "btn-outline-gold px-4 py-2 text-xs" : "px-4 py-2 text-xs font-sans border rounded transition-colors"}
                style={sortOrder !== "latest" ? { borderColor: "var(--color-border)", color: "var(--color-muted-foreground)", background: "transparent" } : {}}
              >
                Latest First
              </button>
              <button
                onClick={() => { setSortOrder("oldest"); setVisibleCount(EPISODES_PER_PAGE); }}
                className={sortOrder === "oldest" ? "btn-outline-gold px-4 py-2 text-xs" : "px-4 py-2 text-xs font-sans border rounded transition-colors"}
                style={sortOrder !== "oldest" ? { borderColor: "var(--color-border)", color: "var(--color-muted-foreground)", background: "transparent" } : {}}
              >
                Oldest First
              </button>
            </div>
            <p className="text-center font-sans text-xs mb-10" style={{ color: "var(--color-muted-foreground)" }}>
              Showing {visibleEpisodes.length} of {archiveEpisodes.length} episodes
            </p>
          </RevealSection>

          {/* Episode list */}
          <div className="space-y-4">
            {visibleEpisodes.map((ep) => (
              <RevealSection key={ep.number}>
                <EpisodeCard ep={ep} />
              </RevealSection>
            ))}
          </div>

          {/* Load More button */}
          {hasMore && (
            <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3">
              <button
                onClick={handleLoadMore}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  borderColor: "var(--color-gold)",
                  color: "var(--color-gold)",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(212, 168, 67, 0.08)";
                  }
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                }}
              >
                {isLoading ? (
                  <>
                    <span
                      className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                      style={{ borderColor: "var(--color-gold)", borderTopColor: "transparent" }}
                    />
                    Loading…
                  </>
                ) : (
                  <>
                    <ChevronDown size={16} />
                    Load {Math.min(EPISODES_PER_PAGE, remaining)} More Episode{Math.min(EPISODES_PER_PAGE, remaining) !== 1 ? "s" : ""}
                  </>
                )}
              </button>
              <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                {remaining} more episode{remaining !== 1 ? "s" : ""} in the archive
              </span>
            </div>
          )}

          {/* All loaded message */}
          {!hasMore && archiveEpisodes.length > EPISODES_PER_PAGE && (
            <div className="mt-10 text-center">
              <span
                className="inline-flex items-center gap-2 font-sans text-xs tracking-widest uppercase"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                <div className="h-px w-8" style={{ background: "var(--color-border)" }} />
                All {archiveEpisodes.length} episodes loaded
                <div className="h-px w-8" style={{ background: "var(--color-border)" }} />
              </span>
            </div>
          )}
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
                background: "linear-gradient(135deg, rgba(16, 14, 11, 1), rgba(12, 10, 8, 1))",
              }}
            >
              <Mic size={40} style={{ color: "var(--color-gold)" }} className="mx-auto mb-6" />
              <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
                WANT TO BE A GUEST?
              </h2>
              <p className="font-sans text-base mb-8 max-w-xl mx-auto" style={{ color: "var(--color-muted-foreground)" }}>
                Les is always looking for inspiring guests — authors, musicians, entrepreneurs, and faith leaders who are imagineering their futures. Reach out to be considered for an upcoming episode.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <NavLink
                  href="/contact"
                  className="btn-outline-gold px-8 py-3"
                >
                  <ExternalLink size={14} /> Pitch Your Story
                </NavLink>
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
    </>
  );
}
