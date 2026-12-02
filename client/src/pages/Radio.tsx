import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import NavLink from "@/components/NavLink";
import {
  Radio,
  Mic,
  ExternalLink,
  Play,
  Pause,
  Clock,
  Calendar,
  Headphones,
  ChevronDown,
  Rss,
  Copy,
  RotateCcw,
  RotateCw,
  Download,
  X,
  Video,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface DisplayEpisode {
  id: number;
  episodeNumber: number;
  number: string;
  title: string;
  description: string;
  duration: string;
  date: string;
  category: string;
  audioUrl: string | null;
  videoUrl: string | null;
  coverImageUrl: string | null;
  listenUrl: string;
}

function getEmbedVideoUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}?autoplay=1`;
      if (u.pathname.startsWith("/embed/")) return url;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace(/^\/+/, "");
      if (id) return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
  } catch {
    return null;
  }
  return null;
}

const FALLBACK_EPISODES: DisplayEpisode[] = [
  {
    id: 12,
    episodeNumber: 12,
    number: "EP 012",
    title: "Imagineering Your Future: Turning Vision Into Reality",
    description: "Les shares the core principles behind his Imagineer philosophy — how anyone can transform their biggest dreams into actionable plans and real-world results.",
    duration: "42 min",
    date: "Jan 2024",
    category: "Motivation",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 11,
    episodeNumber: 11,
    number: "EP 011",
    title: "Faith, Music & the Creative Life",
    description: "A deep conversation about how faith shapes the creative process, from writing gospel songs to designing award-winning graphics and publishing books.",
    duration: "38 min",
    date: "Nov 2023",
    category: "Faith & Creativity",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 10,
    episodeNumber: 10,
    number: "EP 010",
    title: "SolarTrek: Driving Across America on Sunshine",
    description: "Les recounts his cross-country SolarTrek journey — the planning, the challenges, the communities he met, and the message of clean energy for everyone.",
    duration: "55 min",
    date: "Sep 2023",
    category: "SolarTrek",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 9,
    episodeNumber: 9,
    number: "EP 009",
    title: "Publishing Your First Book: A Step-by-Step Guide",
    description: "Les walks through the entire self-publishing process — from manuscript to printed book — drawing on his experience publishing 7 books across multiple genres.",
    duration: "47 min",
    date: "Jul 2023",
    category: "Publishing",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 8,
    episodeNumber: 8,
    number: "EP 008",
    title: "The Power of Gratitude in Business and Life",
    description: "How cultivating a gratitude practice can transform your entrepreneurial mindset, improve relationships, and open unexpected doors of opportunity.",
    duration: "33 min",
    date: "May 2023",
    category: "Entrepreneurship",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 7,
    episodeNumber: 7,
    number: "EP 007",
    title: "Q&A: Your Most Asked Questions Answered",
    description: "Les answers listener questions about motivation, music, writing, solar energy, and the Imagineer lifestyle. Packed with practical wisdom and personal stories.",
    duration: "50 min",
    date: "Mar 2023",
    category: "Q&A",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 6,
    episodeNumber: 6,
    number: "EP 006",
    title: "Designing a Life Worth Living",
    description: "Les applies his graphic design principles to life architecture — how intentional design thinking can reshape your career, relationships, and daily habits.",
    duration: "44 min",
    date: "Jan 2023",
    category: "Motivation",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 5,
    episodeNumber: 5,
    number: "EP 005",
    title: "Music as Ministry: The Gospel of Sound",
    description: "An intimate look at how Les uses music as a vehicle for ministry — the songwriting process, performing for thousands, and the spiritual weight of every lyric.",
    duration: "41 min",
    date: "Nov 2022",
    category: "Faith & Creativity",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 4,
    episodeNumber: 4,
    number: "EP 004",
    title: "Electric Vehicles & the Future of Clean Energy",
    description: "Les dives into the EV revolution, what it means for everyday Americans, and how his SolarTrek experience changed his perspective on energy independence.",
    duration: "36 min",
    date: "Sep 2022",
    category: "SolarTrek",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 3,
    episodeNumber: 3,
    number: "EP 003",
    title: "The Entrepreneur's Mindset: Risk, Resilience & Reward",
    description: "From graphic design studio to published author and motivational speaker — Les traces his entrepreneurial journey and the mindset shifts that made it possible.",
    duration: "52 min",
    date: "Jul 2022",
    category: "Entrepreneurship",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 2,
    episodeNumber: 2,
    number: "EP 002",
    title: "Writing Your Story Before It Writes You",
    description: "Why every person has a book inside them, how to find your unique voice, and the practical steps Les took to go from idea to published author seven times over.",
    duration: "39 min",
    date: "May 2022",
    category: "Publishing",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
    listenUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    id: 1,
    episodeNumber: 1,
    number: "EP 001",
    title: "Welcome to Q&A — The Imagineer Pilot",
    description: "The very first episode: Les introduces himself, the show's mission, and what it means to be an Imagineer. A foundational listen for every new follower.",
    duration: "28 min",
    date: "Mar 2022",
    category: "Motivation",
    audioUrl: null,
    videoUrl: null,
    coverImageUrl: null,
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

const CATEGORY_COLORS_RGB: Record<string, string> = {
  "Motivation": "#d4a843",
  "Faith & Creativity": "#7b6bb5",
  "SolarTrek": "#4aad7a",
  "Publishing": "#c4614a",
  "Entrepreneurship": "#5a9ab5",
  "Q&A": "#d4a843",
  "Music": "#d4a843",
};

function formatDateLabel(dateInput: Date | string): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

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
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("revealed");
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`reveal-section ${className}`}>
      {children}
    </div>
  );
}

function EpisodeCard({
  ep,
  isPlaying,
  onPlayEpisode,
  onWatchVideo,
}: {
  ep: DisplayEpisode;
  isPlaying: boolean;
  onPlayEpisode: (ep: DisplayEpisode) => void;
  onWatchVideo: (ep: DisplayEpisode) => void;
}) {
  const categoryColorRgb = CATEGORY_COLORS_RGB[ep.category] ?? "#d4a843";

  return (
    <div
      className="group rounded-lg border p-6 transition-all duration-300"
      style={{
        borderColor: isPlaying ? "var(--color-gold)" : "var(--color-border)",
        background: "var(--color-surface)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(212, 168, 67, 0.45)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = isPlaying
          ? "var(--color-gold)"
          : "var(--color-border)";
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
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
            <Clock size={11} /> {ep.duration}
          </div>
          {ep.videoUrl && (
            <button
              type="button"
              onClick={() => onWatchVideo(ep)}
              className="btn-outline-gold px-4 py-2 text-xs"
            >
              <Video size={12} /> Watch Video
            </button>
          )}
          {ep.audioUrl ? (
            <button
              type="button"
              onClick={() => onPlayEpisode(ep)}
              className="btn-outline-gold px-4 py-2 text-xs"
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} fill="currentColor" />}
              {isPlaying ? "Playing" : "Play Audio"}
            </button>
          ) : !ep.videoUrl ? (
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
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function RadioPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const episodesQuery = trpc.podcast.listPublished.useQuery();
  const archiveEpisodes: DisplayEpisode[] =
    episodesQuery.data && episodesQuery.data.length > 0
      ? episodesQuery.data.map((ep) => ({
          id: ep.id,
          episodeNumber: ep.episodeNumber,
          number: `EP ${String(ep.episodeNumber).padStart(3, "0")}`,
          title: ep.title,
          description: ep.description,
          duration: ep.duration,
          date: formatDateLabel(ep.publishedAt),
          category: ep.category,
          audioUrl: ep.audioUrl ?? null,
          videoUrl: ep.videoUrl ?? null,
          coverImageUrl: ep.coverImageUrl ?? null,
          listenUrl: ep.externalUrl || "https://www.youtube.com/@LesLaMotte",
        }))
      : FALLBACK_EPISODES;

  const latestEpisode = archiveEpisodes[0] ?? FALLBACK_EPISODES[0];

  const [visibleCount, setVisibleCount] = useState(EPISODES_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Built-in Podcast Audio + Video Player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoSectionRef = useRef<HTMLDivElement | null>(null);
  const [activeEpisode, setActiveEpisode] = useState<DisplayEpisode | null>(null);
  const [activeVideoEpisode, setActiveVideoEpisode] = useState<DisplayEpisode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleWatchVideo = (ep: DisplayEpisode) => {
    if (!ep.videoUrl) return;
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    setActiveVideoEpisode(ep);
    setTimeout(() => {
      videoSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  const handlePlayEpisode = (ep: DisplayEpisode) => {
    if (!ep.audioUrl) return;
    if (activeEpisode?.id === ep.id && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    setActiveEpisode(ep);
    setCurrentTime(0);
    setAudioDuration(0);
    setIsPlaying(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }, 50);
  };

  const skipBy = (deltaSec: number) => {
    if (!audioRef.current) return;
    const next = Math.max(0, Math.min(audioDuration || Infinity, audioRef.current.currentTime + deltaSec));
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const copyRssFeed = () => {
    navigator.clipboard?.writeText("https://leslamotte.com/api/podcast/rss.xml");
    toast.success("Podcast RSS Feed URL copied!");
  };

  const sortedEpisodes = sortOrder === "latest" ? [...archiveEpisodes] : [...archiveEpisodes].reverse();
  const visibleEpisodes = sortedEpisodes.slice(0, visibleCount);
  const hasMore = visibleCount < sortedEpisodes.length;
  const remaining = sortedEpisodes.length - visibleCount;

  function handleLoadMore() {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + EPISODES_PER_PAGE, archiveEpisodes.length));
      setIsLoadingMore(false);
      setTimeout(() => {
        loadMoreRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }, 250);
  }

  return (
    <>
      <Helmet>
        <title>Q&amp;A Radio &amp; Podcast — Les LaMotte</title>
        <meta
          name="description"
          content="Listen to the Q&A Radio & Podcast with Les LaMotte — candid conversations on faith, creativity, entrepreneurship, SolarTrek, and living a purpose-driven Imagineer life."
        />
        <link rel="canonical" href="https://leslamotte.com/radio" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Q&A Radio & Podcast — Les LaMotte"
          href="https://leslamotte.com/api/podcast/rss.xml"
        />
      </Helmet>

      <div className={`min-h-screen ${activeEpisode ? "pb-28" : ""}`} style={{ background: "var(--color-background)" }}>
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
              <Radio size={12} /> Q&amp;A Radio &amp; Podcast
            </div>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
              Q&amp;A PODCAST
            </h1>
            <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-8" style={{ color: "var(--color-gold)" }}>
              "Real conversations about faith, creativity, and imagineering your future"
            </p>
            <p className="font-sans text-base max-w-xl mx-auto mb-10" style={{ color: "var(--color-muted-foreground)" }}>
              Join Les LaMotte for in-depth podcast episodes, listener Q&amp;A sessions, and inspiring stories from the front lines of the Imagineer life.
            </p>

            {/* Share + RSS Subscribe Bar */}
            <div className="flex flex-wrap gap-3 justify-center mb-6">
              <ShareButton
                url="https://leslamotte.com/podcast"
                title="Q&A Podcast — Les LaMotte"
                description="Candid conversations on faith, creativity, entrepreneurship, and living a purpose-driven life."
              />
              <button
                type="button"
                onClick={copyRssFeed}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-xs font-medium transition-all duration-200"
                style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "rgba(212, 168, 67, 0.1)" }}
              >
                <Rss size={12} /> Copy Podcast RSS Feed <Copy size={11} />
              </button>
              <a
                href="/api/podcast/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-xs font-medium transition-all duration-200"
                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
              >
                <ExternalLink size={12} /> RSS XML
              </a>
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

        {/* Active Video Podcast Theater Player */}
        {activeVideoEpisode && activeVideoEpisode.videoUrl && (
          <section ref={videoSectionRef} className="py-10 border-t" style={{ borderColor: "rgba(212, 168, 67, 0.35)" }}>
            <div className="container max-w-4xl">
              <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--color-gold)", background: "#0b0a08" }}>
                <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "var(--color-border)" }}>
                  <div className="min-w-0">
                    <span className="font-display text-sm tracking-wider mr-2" style={{ color: "var(--color-gold)" }}>
                      {activeVideoEpisode.number}
                    </span>
                    <span className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
                      {activeVideoEpisode.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVideoEpisode(null)}
                    className="p-1.5 rounded border shrink-0"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="w-full aspect-video bg-black">
                  {getEmbedVideoUrl(activeVideoEpisode.videoUrl) ? (
                    <iframe
                      src={getEmbedVideoUrl(activeVideoEpisode.videoUrl)!}
                      title={activeVideoEpisode.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      autoPlay
                      playsInline
                      src={activeVideoEpisode.videoUrl}
                      poster={activeVideoEpisode.coverImageUrl || undefined}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Featured / Latest Episode */}
        <RevealSection>
          <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
            <div className="container">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
                <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>
                  Latest Episode
                </span>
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
                      {latestEpisode.coverImageUrl ? (
                        <img
                          src={latestEpisode.coverImageUrl}
                          alt={latestEpisode.title}
                          className="w-32 h-32 object-cover rounded-xl mx-auto mb-4 border"
                          style={{ borderColor: "var(--color-gold)" }}
                        />
                      ) : (
                        <div
                          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-2"
                          style={{ borderColor: "var(--color-gold)", background: "rgba(212, 168, 67, 0.1)" }}
                        >
                          <Mic size={32} style={{ color: "var(--color-gold)" }} />
                        </div>
                      )}
                      <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                        {latestEpisode.number}
                      </div>
                      <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
                        {latestEpisode.date}
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-2 p-8 flex flex-col justify-center">
                    <div
                      className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-sans tracking-wide w-fit"
                      style={{
                        background: "rgba(212, 168, 67, 0.1)",
                        color: "var(--color-gold)",
                        border: "1px solid rgba(212, 168, 67, 0.3)",
                      }}
                    >
                      {latestEpisode.category}
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
                      {latestEpisode.title}
                    </h2>
                    <p className="font-sans text-sm leading-relaxed mb-6" style={{ color: "var(--color-muted-foreground)" }}>
                      {latestEpisode.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                        <Clock size={12} /> {latestEpisode.duration}
                      </div>
                      {latestEpisode.videoUrl && (
                        <button
                          type="button"
                          onClick={() => handleWatchVideo(latestEpisode)}
                          className="btn-outline-gold px-6 py-2"
                        >
                          <Video size={14} /> Watch Video
                        </button>
                      )}
                      {latestEpisode.audioUrl ? (
                        <button
                          type="button"
                          onClick={() => handlePlayEpisode(latestEpisode)}
                          className="btn-outline-gold px-6 py-2"
                        >
                          {activeEpisode?.id === latestEpisode.id && isPlaying ? (
                            <>
                              <Pause size={14} /> Pause Audio
                            </>
                          ) : (
                            <>
                              <Play size={14} fill="currentColor" /> Play Audio
                            </>
                          )}
                        </button>
                      ) : !latestEpisode.videoUrl ? (
                        <a
                          href={latestEpisode.listenUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline-gold px-6 py-2"
                        >
                          <Play size={14} fill="currentColor" /> Listen Now
                        </a>
                      ) : null}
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
                <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>
                  Episode Archive
                </span>
                <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              </div>
              <div className="flex items-center justify-center gap-2 mb-6">
                <button
                  onClick={() => {
                    setSortOrder("latest");
                    setVisibleCount(EPISODES_PER_PAGE);
                  }}
                  className={
                    sortOrder === "latest"
                      ? "btn-outline-gold px-4 py-2 text-xs"
                      : "px-4 py-2 text-xs font-sans border rounded transition-colors"
                  }
                  style={
                    sortOrder !== "latest"
                      ? { borderColor: "var(--color-border)", color: "var(--color-muted-foreground)", background: "transparent" }
                      : {}
                  }
                >
                  Latest First
                </button>
                <button
                  onClick={() => {
                    setSortOrder("oldest");
                    setVisibleCount(EPISODES_PER_PAGE);
                  }}
                  className={
                    sortOrder === "oldest"
                      ? "btn-outline-gold px-4 py-2 text-xs"
                      : "px-4 py-2 text-xs font-sans border rounded transition-colors"
                  }
                  style={
                    sortOrder !== "oldest"
                      ? { borderColor: "var(--color-border)", color: "var(--color-muted-foreground)", background: "transparent" }
                      : {}
                  }
                >
                  Oldest First
                </button>
              </div>
              <p className="text-center font-sans text-xs mb-10" style={{ color: "var(--color-muted-foreground)" }}>
                Showing {visibleEpisodes.length} of {archiveEpisodes.length} episodes
              </p>
            </RevealSection>

            <div className="space-y-4">
              {visibleEpisodes.map((ep) => (
                <RevealSection key={ep.id}>
                  <EpisodeCard
                    ep={ep}
                    isPlaying={activeEpisode?.id === ep.id && isPlaying}
                    onPlayEpisode={handlePlayEpisode}
                    onWatchVideo={handleWatchVideo}
                  />
                </RevealSection>
              ))}
            </div>

            {hasMore && (
              <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{
                    borderColor: "var(--color-gold)",
                    color: "var(--color-gold)",
                    background: "transparent",
                  }}
                >
                  {isLoadingMore ? (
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
                      Load {Math.min(EPISODES_PER_PAGE, remaining)} More Episode
                      {Math.min(EPISODES_PER_PAGE, remaining) !== 1 ? "s" : ""}
                    </>
                  )}
                </button>
                <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                  {remaining} more episode{remaining !== 1 ? "s" : ""} in the archive
                </span>
              </div>
            )}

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
                  <NavLink href="/contact" className="btn-outline-gold px-8 py-3">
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

        {/* Sticky Podcast Audio Player */}
        {activeEpisode && activeEpisode.audioUrl && (
          <div
            className="fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-md px-4 py-3"
            style={{
              background: "rgba(14, 13, 11, 0.96)",
              borderColor: "rgba(212, 168, 67, 0.45)",
            }}
          >
            <audio
              ref={audioRef}
              src={activeEpisode.audioUrl}
              onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
              onLoadedMetadata={() => setAudioDuration(audioRef.current?.duration ?? 0)}
              onEnded={() => setIsPlaying(false)}
            />
            <div className="container max-w-6xl flex flex-col md:flex-row items-center gap-3">
              <div className="flex items-center gap-3 min-w-0 md:w-1/3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center border shrink-0"
                  style={{ borderColor: "var(--color-gold)", background: "rgba(212,168,67,0.12)" }}
                >
                  <Mic size={16} style={{ color: "var(--color-gold)" }} />
                </div>
                <div className="min-w-0">
                  <div className="font-sans text-[11px] uppercase tracking-wider" style={{ color: "var(--color-gold)" }}>
                    {activeEpisode.number}
                  </div>
                  <div className="font-sans text-sm font-semibold truncate" style={{ color: "var(--color-foreground)" }}>
                    {activeEpisode.title}
                  </div>
                </div>
              </div>

              <div className="flex-1 w-full flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => skipBy(-15)}
                    title="Back 15 seconds"
                    className="p-1.5 rounded hover:opacity-80"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    <RotateCcw size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayEpisode(activeEpisode)}
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: "var(--color-gold)", color: "#0e0d0b" }}
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => skipBy(15)}
                    title="Forward 15 seconds"
                    className="p-1.5 rounded hover:opacity-80"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    <RotateCw size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    className="px-2 py-0.5 rounded border font-mono text-xs"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                  >
                    {playbackRate}x
                  </button>
                </div>
                <div className="w-full flex items-center gap-2 font-mono text-[11px]" style={{ color: "var(--color-muted-foreground)" }}>
                  <span>{formatSeconds(currentTime)}</span>
                  <input
                    type="range"
                    min={0}
                    max={audioDuration || 100}
                    value={currentTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (audioRef.current) audioRef.current.currentTime = val;
                      setCurrentTime(val);
                    }}
                    className="flex-1 accent-[#d4a843]"
                  />
                  <span>{formatSeconds(audioDuration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeEpisode.audioUrl}
                  download
                  className="p-2 rounded border"
                  title="Download MP3"
                  style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                >
                  <Download size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.pause();
                    setIsPlaying(false);
                    setActiveEpisode(null);
                  }}
                  title="Close Player"
                  className="p-2 rounded border"
                  style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
