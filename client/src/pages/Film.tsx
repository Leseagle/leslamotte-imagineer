import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Film as FilmIcon, Play, Award, Clapperboard, ExternalLink, ChevronRight, Users, Camera } from "lucide-react";

// ── Scroll-reveal hook (inline for isolation) ──────────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

// ── Data ───────────────────────────────────────────────────────────────────
const FEATURED_FILM = {
  title: "Sonrise: A New Tomorrow",
  year: "2023",
  role: "Executive Producer",
  genre: "Inspirational Drama",
  runtime: "92 min",
  logline:
    "A sweeping inspirational drama that follows the journey of a community rediscovering hope, faith, and the courage to imagine a better tomorrow — brought to life through Les LaMotte's vision as Executive Producer.",
  description:
    "Sonrise: A New Tomorrow is the flagship film project from Les LaMotte, blending cinematic storytelling with the motivational spirit that has defined his career across music, literature, and design. The film explores themes of resilience, creativity, and the transformative power of believing in what is possible.",
  imdbUrl: "https://www.imdb.com/name/nm3527984/",
  youtubeId: null,
};

const FILM_CREDITS = [
  {
    title: "Sonrise: A New Tomorrow",
    year: "2023",
    role: "Executive Producer",
    genre: "Inspirational Drama",
    status: "Completed",
    description:
      "A feature-length inspirational drama exploring themes of hope, community, and the courage to dream. Les served as Executive Producer, overseeing the full production from concept to completion.",
  },
  {
    title: "Imagineer Your Future",
    year: "2022",
    role: "Executive Producer / Director",
    genre: "Motivational Documentary",
    status: "Completed",
    description:
      "A motivational documentary short that distills Les's philosophy of imagineering — the art of combining imagination with engineering to create real-world results. Features interviews, music, and original design work.",
  },
  {
    title: "SolarTrek: The Journey",
    year: "2021",
    role: "Executive Producer",
    genre: "Documentary",
    status: "Completed",
    description:
      "A documentary following the SolarTrek initiative, capturing the workshops, community impact, and the inspiring stories of participants who built their own solar energy systems.",
  },
  {
    title: "The Walt Disney Legacy",
    year: "2019",
    role: "Industrial Film Consultant",
    genre: "Industrial / Corporate",
    status: "Completed",
    description:
      "Contributed as a creative consultant on major industrial film projects connected to the Walt Disney theme park legacy, drawing on decades of experience in design and creative production.",
  },
  {
    title: "4th of July Celebration",
    year: "2021",
    role: "Director / Producer",
    genre: "Event Film",
    status: "Completed",
    description:
      "A high-definition 1080p event film capturing a patriotic 4th of July celebration, showcasing Les's versatility as a filmmaker and his commitment to documenting community moments.",
  },
  {
    title: "Akademia Executive Award Reel",
    year: "2019",
    role: "Producer",
    genre: "Award Reel",
    status: "Completed",
    description:
      "A professionally produced award reel celebrating Les LaMotte's Akademia Executive Award recognition as a Singer-Songwriter, combining performance footage with biographical narrative.",
  },
];

const PRODUCTION_SERVICES = [
  {
    icon: Clapperboard,
    title: "Executive Production",
    description:
      "Full executive production oversight for feature films, documentaries, and industrial films — from development through distribution.",
  },
  {
    icon: Camera,
    title: "Industrial Film",
    description:
      "Corporate and industrial film production with decades of experience working alongside major brands and theme park projects.",
  },
  {
    icon: FilmIcon,
    title: "Documentary Production",
    description:
      "Compelling documentary storytelling that captures real human journeys, community impact, and inspirational narratives.",
  },
  {
    icon: Users,
    title: "Creative Consulting",
    description:
      "Strategic creative consulting for film and video projects, bringing a unique cross-disciplinary perspective from music, design, and literature.",
  },
];

const STATS = [
  { value: "20+", label: "Years in Film" },
  { value: "10+", label: "Productions" },
  { value: "3", label: "Award Wins" },
  { value: "4", label: "Genres" },
];

// ── GoldVideoPlayer ──────────────────────────────────────────────────────────
function GoldVideoPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);

  const handlePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.play();
    setPlaying(true);
    setShowOverlay(false);
  };

  const handlePause = () => setPlaying(false);
  const handleEnded = () => { setPlaying(false); setShowOverlay(true); };

  return (
    <div className="relative">
      {/* Gold corner accents */}
      <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-[#c9a84c] z-10" />
      <div className="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 border-[#c9a84c] z-10" />
      <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 border-[#c9a84c] z-10" />
      <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-[#c9a84c] z-10" />

      {/* Responsive video container */}
      <div
        className="relative w-full border border-[#c9a84c]/20 bg-black"
        style={{ paddingBottom: "56.25%" }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full bg-black"
          controls
          preload="metadata"
          style={{ objectFit: "contain" }}
          onPause={handlePause}
          onEnded={handleEnded}
          onPlay={() => { setPlaying(true); setShowOverlay(false); }}
        >
          <source src={src} type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Custom gold play button overlay */}
        {showOverlay && (
          <button
            onClick={handlePlay}
            aria-label="Play video"
            className="absolute inset-0 flex flex-col items-center justify-center z-20 group"
            style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.65))" }}
          >
            {/* Outer ring */}
            <div
              className="relative flex items-center justify-center rounded-full border-2 border-[#c9a84c] transition-all duration-300 group-hover:border-[#e0be6e] group-hover:scale-110"
              style={{ width: "clamp(64px, 10vw, 96px)", height: "clamp(64px, 10vw, 96px)", boxShadow: "0 0 32px rgba(201,168,76,0.35), 0 0 64px rgba(201,168,76,0.15)" }}
            >
              {/* Inner fill */}
              <div
                className="absolute inset-0 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-300"
                style={{ background: "radial-gradient(circle, #c9a84c 0%, transparent 70%)" }}
              />
              {/* Play triangle */}
              <Play
                className="text-[#c9a84c] group-hover:text-[#e0be6e] transition-colors duration-300 ml-1"
                style={{ width: "clamp(24px, 4vw, 36px)", height: "clamp(24px, 4vw, 36px)" }}
                fill="currentColor"
              />
            </div>
            {/* Label */}
            <span
              className="mt-4 font-display uppercase tracking-[0.25em] text-[#c9a84c] group-hover:text-[#e0be6e] transition-colors duration-300"
              style={{ fontSize: "clamp(0.65rem, 1.5vw, 0.85rem)", textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}
            >
              Play Film
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

// ── Component ──────────────────────────────────────────────────────────────
export default function Film() {
  const heroReveal = useReveal();
  const creditsReveal = useReveal();
  const servicesReveal = useReveal();
  const statsReveal = useReveal();
  const ctaReveal = useReveal();

  return (
    <>
      <Helmet>
        <title>Film Adaptation — Les LaMotte’s Story on the Big Screen</title>
        <meta name="description" content="Explore the film adaptation opportunity for Les LaMotte’s extraordinary life story — from $14 to $14 million, 25 patents, and a journey of faith and innovation." />
      </Helmet>
      <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative flex items-center justify-center overflow-hidden pb-0">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a00] via-[#0a0a0a] to-[#0a0a12]" />
        {/* Film grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundSize: "256px 256px",
          }}
        />
        {/* Decorative film strip lines */}
        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-around opacity-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="h-6 mx-2 bg-[#c9a84c] rounded-sm" />
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-12 flex flex-col justify-around opacity-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="h-6 mx-2 bg-[#c9a84c] rounded-sm" />
          ))}
        </div>

        <div
          ref={heroReveal.ref}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto py-10"
          style={{
            opacity: heroReveal.visible ? 1 : 0,
            transform: heroReveal.visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-[#c9a84c]/40 text-[#c9a84c] text-xs tracking-[0.2em] uppercase px-4 py-2 rounded-full mb-8">
            <FilmIcon size={12} />
            Executive Producer · Filmmaker · Creative Visionary
          </div>

          <h1
            className="font-display uppercase text-white leading-none mb-6"
            style={{ fontSize: "clamp(3.5rem, 10vw, 8rem)", letterSpacing: "-0.02em" }}
          >
            Film &amp;{" "}
            <span className="text-[#c9a84c]">Cinema</span>
          </h1>

          <p className="font-serif italic text-xl md:text-2xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
            "Storytelling is the most powerful tool we have — film gives that story a heartbeat."
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-10">
            <a
              href={FEATURED_FILM.imdbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold px-8 py-4"
            >
              <ExternalLink size={16} />
              View on IMDb
            </a>
            <a
              href="#credits"
              className="btn-outline-gold px-8 py-4"
            >
              Film Credits
              <ChevronRight size={16} />
            </a>
            <ShareButton
              url="https://leslamotte.com/film"
              title="Film Adaptation — Les LaMotte’s Story"
              description="Explore the film adaptation opportunity for Les LaMotte’s extraordinary life story."
            />
          </div>
        </div>
      </section>

      {/* ── On Grandpa's Shoulders Poster ──────────────────────────────── */}
      <section className="pt-0 pb-0">
        <div className="relative w-full">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/on-grandpas-shoulders-poster_4ea4e996.png"
            alt="On Grandpa's Shoulders — Scene 1"
            className="w-full object-cover object-top block"
            style={{ maxHeight: "520px" }}
          />
          {/* Gradient fade at bottom */}
          <div
            className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
            style={{ background: "linear-gradient(to bottom, transparent, #0a0a0a)" }}
          />
          {/* Watch Film overlay button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <a
              href="#grandpas-shoulders-video"
              className="flex items-center gap-3 px-8 py-4 font-display tracking-widest text-lg uppercase transition-all duration-300"
              style={{
                border: "2px solid #c9a84c",
                color: "#c9a84c",
                background: "rgba(10,10,10,0.55)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                letterSpacing: "0.18em",
                boxShadow: "0 0 32px rgba(201,168,76,0.25), inset 0 0 16px rgba(201,168,76,0.05)",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "rgba(201,168,76,0.15)";
                el.style.boxShadow = "0 0 48px rgba(201,168,76,0.45), inset 0 0 24px rgba(201,168,76,0.1)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "rgba(10,10,10,0.55)";
                el.style.boxShadow = "0 0 32px rgba(201,168,76,0.25), inset 0 0 16px rgba(201,168,76,0.05)";
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
              Watch Film
            </a>
          </div>
        </div>
      </section>

      {/* ── Film Adaptation Potential Video ──────────────────────────────── */}
      <section className="pt-0 pb-4 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Section label */}
          <div className="text-center mb-12">
            <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-3">Featured Presentation</div>
            <h2
              className="font-display text-white uppercase leading-none mb-4"
              style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}
            >
              Film Adaptation Potential —{" "}
              <span className="text-[#c9a84c]">Imagineer Your Future</span>
            </h2>
            <div className="w-16 h-px bg-[#c9a84c]/40 mx-auto" />
          </div>

          {/* Video embed with gold border frame */}
          <div className="relative">
            {/* Gold corner accents */}
            <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-[#c9a84c] z-10" />
            <div className="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 border-[#c9a84c] z-10" />
            <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 border-[#c9a84c] z-10" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-[#c9a84c] z-10" />

            {/* Responsive iframe container */}
            <div
              className="relative w-full border border-[#c9a84c]/20"
              style={{ paddingBottom: "56.25%" /* 16:9 */ }}
            >
              <iframe
                src="https://app.heygen.com/embeds/557dd06ac6834ffeabf136305feebcef"
                title="Film Adaptation Potential — Imagineer Your Future"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
                style={{ border: "none" }}
              />
            </div>
          </div>

          {/* Label below video — links to inquiry form */}
          <div className="mt-8 flex flex-col items-center gap-3">
            <div className="flex items-center gap-4">
              <div className="h-px w-12 bg-[#c9a84c]/40" />
              <a
                href="/film-inquiry"
                className="group font-serif italic text-[#c9a84c] tracking-wide text-center hover:text-[#e0be6e] transition-colors"
                style={{ fontSize: "clamp(1rem, 2.2vw, 1.35rem)" }}
              >
                Film & Television Adaptation Opportunity —{" "}
                <span className="not-italic font-display uppercase tracking-widest text-white/80 group-hover:text-white transition-colors"
                  style={{ fontSize: "0.85em" }}
                >
                  Imagineer Your Future
                </span>
              </a>
              <div className="h-px w-12 bg-[#c9a84c]/40" />
            </div>
            <a
              href="/film-inquiry"
              className="text-[#c9a84c]/60 hover:text-[#c9a84c] text-xs tracking-widest uppercase transition-colors underline underline-offset-4"
            >
              Click to submit an inquiry
            </a>
          </div>
        </div>
      </section>

      {/* ── ON GRANDPA'S SHOULDERS ──────────────────────────────── */}
      <section id="grandpas-shoulders-video" className="pt-4 pb-16 px-6 bg-[#0d0d0d]">
        <div className="max-w-5xl mx-auto">
          {/* Section label */}
          <div className="text-center mb-12">
            <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-3">New Release</div>
            <h2
              className="font-display text-white uppercase leading-none mb-4"
              style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}
            >
              On Grandpa's{" "}
              <span className="text-[#c9a84c]">Shoulders</span>
            </h2>
            <p className="text-white/50 text-sm max-w-xl mx-auto leading-relaxed mb-2">
              <em className="text-[#c9a84c]/80">Adapted from:</em> Les LaMotte's Book{" "}
              <strong className="text-white/80">"Imagineer Your Future"</strong>
            </p>
            <p className="text-white/40 text-xs tracking-widest uppercase mb-1">
              Film by: Les LaMotte, Executive Director · Al LaMotte, Idea &amp; Editor
            </p>
            <div className="w-16 h-px bg-[#c9a84c]/40 mx-auto mt-4" />
          </div>

          {/* Video player with gold border frame + custom play button */}
          <GoldVideoPlayer src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/on-grandpas-shoulders_79266a34.mp4" />

          {/* Scene label */}
          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="flex items-center gap-4">
              <div className="h-px w-12 bg-[#c9a84c]/40" />
              <span className="font-serif italic text-[#c9a84c] tracking-wide text-center"
                style={{ fontSize: "clamp(0.9rem, 2vw, 1.2rem)" }}
              >
                Scene 1 — On Grandpa's Shoulders
              </span>
              <div className="h-px w-12 bg-[#c9a84c]/40" />
            </div>
            <p className="text-white/30 text-xs tracking-widest uppercase">Adapted from Imagineer Your Future</p>

          </div>
        </div>
      </section>

      {/* ── Featured Film ─────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Poster placeholder */}
            <div className="relative aspect-[2/3] max-w-sm mx-auto md:mx-0">
              <div className="absolute inset-0 bg-gradient-to-br from-[#1a0e00] to-[#0a0a0a] border border-[#c9a84c]/20 flex flex-col items-center justify-center gap-4">
                <Clapperboard size={64} className="text-[#c9a84c]/40" />
                <div className="text-center px-6">
                  <div className="font-display text-white text-2xl uppercase tracking-wider mb-2">
                    {FEATURED_FILM.title}
                  </div>
                  <div className="text-[#c9a84c] text-sm tracking-widest uppercase">{FEATURED_FILM.year}</div>
                </div>
              </div>
              {/* Gold corner accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#c9a84c]" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#c9a84c]" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#c9a84c]" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#c9a84c]" />
            </div>

            {/* Info */}
            <div>
              <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-4">Featured Production</div>
              <h2
                className="font-display text-white uppercase leading-none mb-4"
                style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
              >
                {FEATURED_FILM.title}
              </h2>

              <div className="flex flex-wrap gap-3 mb-6">
                {[FEATURED_FILM.year, FEATURED_FILM.role, FEATURED_FILM.genre, FEATURED_FILM.runtime].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs tracking-widest uppercase border border-[#c9a84c]/30 text-[#c9a84c]/80 px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-white/60 leading-relaxed mb-4">{FEATURED_FILM.logline}</p>
              <p className="text-white/50 text-sm leading-relaxed mb-8">{FEATURED_FILM.description}</p>

              <a
                href={FEATURED_FILM.imdbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#c9a84c] text-sm tracking-widest uppercase border-b border-[#c9a84c]/40 pb-1 hover:border-[#c9a84c] transition-colors"
              >
                View on IMDb <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Film Credits ──────────────────────────────────────────────────── */}
      <section id="credits" className="py-24 px-6 bg-[#0d0d0d]">
        <div
          ref={creditsReveal.ref}
          className="max-w-6xl mx-auto"
          style={{
            opacity: creditsReveal.visible ? 1 : 0,
            transform: creditsReveal.visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.8s ease, transform 0.8s ease",
          }}
        >
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-3">Filmography</div>
              <h2
                className="font-display text-white uppercase leading-none"
                style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
              >
                Film Credits
              </h2>
            </div>
            <div className="hidden md:block h-px flex-1 bg-[#c9a84c]/20 ml-8 mb-3" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {FILM_CREDITS.map((film, i) => (
              <div
                key={film.title}
                className="border border-[#c9a84c]/15 bg-[#0f0f0f] p-6 hover:border-[#c9a84c]/40 transition-colors group"
                style={{
                  opacity: creditsReveal.visible ? 1 : 0,
                  transform: creditsReveal.visible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display text-white text-xl uppercase tracking-wide group-hover:text-[#c9a84c] transition-colors">
                      {film.title}
                    </h3>
                    <div className="text-[#c9a84c] text-xs tracking-widest uppercase mt-1">{film.role}</div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <div className="text-white/40 text-sm">{film.year}</div>
                    <div className="text-xs text-green-400/70 mt-1">{film.status}</div>
                  </div>
                </div>
                <div className="text-[#c9a84c]/50 text-xs tracking-widest uppercase mb-3">{film.genre}</div>
                <p className="text-white/50 text-sm leading-relaxed">{film.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Production Services ───────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div
          ref={servicesReveal.ref}
          className="max-w-6xl mx-auto"
          style={{
            opacity: servicesReveal.visible ? 1 : 0,
            transform: servicesReveal.visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.8s ease, transform 0.8s ease",
          }}
        >
          <div className="text-center mb-16">
            <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-3">What Les Brings</div>
            <h2
              className="font-display text-white uppercase leading-none"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
            >
              Production Expertise
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTION_SERVICES.map((svc, i) => (
              <div
                key={svc.title}
                className="border border-[#c9a84c]/15 p-6 text-center hover:border-[#c9a84c]/40 transition-colors"
                style={{
                  opacity: servicesReveal.visible ? 1 : 0,
                  transform: servicesReveal.visible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`,
                }}
              >
                <div className="w-12 h-12 border border-[#c9a84c]/30 flex items-center justify-center mx-auto mb-4">
                  <svc.icon size={22} className="text-[#c9a84c]" />
                </div>
                <h3 className="font-display text-white text-lg uppercase tracking-wide mb-3">{svc.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{svc.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Awards Callout ────────────────────────────────────────────────── */}
      <section className="py-16 px-6 bg-[#0d0d0d] border-y border-[#c9a84c]/15">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="shrink-0 w-20 h-20 border-2 border-[#c9a84c] flex items-center justify-center">
            <Award size={36} className="text-[#c9a84c]" />
          </div>
          <div>
            <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-2">Recognition</div>
            <h3 className="font-display text-white text-2xl uppercase tracking-wide mb-2">
              Akademia Executive Award Winner
            </h3>
            <p className="text-white/50 text-sm leading-relaxed">
              Les LaMotte is an Akademia Award-winning creative executive, recognized for his outstanding contributions
              to music, film, and the arts — a testament to a career built on imagination and excellence.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section
        ref={ctaReveal.ref}
        className="py-24 px-6 bg-gradient-to-b from-[#0d0d0d] to-[#0a0a0a] border-t border-[#c9a84c]/15"
        style={{
          opacity: ctaReveal.visible ? 1 : 0,
          transform: ctaReveal.visible ? "translateY(0)" : "translateY(32px)",
          transition: "opacity 0.8s ease, transform 0.8s ease",
        }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-4">Collaborate</div>
          <h2
            className="font-display text-white uppercase leading-none mb-6"
            style={{ fontSize: "clamp(2rem, 6vw, 4rem)" }}
          >
            Let's Make Something
            <br />
            <span className="text-[#c9a84c]">Extraordinary</span>
          </h2>
          <p className="text-white/50 leading-relaxed mb-10 max-w-xl mx-auto">
            Whether you're looking for an executive producer, creative consultant, or a visionary partner to bring
            your film project to life — Les LaMotte brings decades of cross-disciplinary expertise to every
            production.
          </p>
          <a
            href="/contact"
            className="btn-outline-gold px-10 py-4"
          >
            Start a Conversation
            <ChevronRight size={16} />
          </a>
        </div>
      </section>
      </div>
    </>
  );
}
