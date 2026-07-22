import { useEffect, useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { ExternalLink, BookOpen, ArrowRight, Zap, SlidersHorizontal, ArrowUpDown, Search, X, ArrowUp } from "lucide-react";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

const BOOKS = [
  {
    title: "Imagineer Your Future: Discover Your Core Passions",
    year: "2021",
    genre: "Motivational · Memoir · Spiritual",
    description:
      "A hybrid memoir, mentor guide, and spiritual roadmap that helps readers discover their core passions before making educational or business decisions. Les reveals insight from both his successes and failures — a compelling story that became a roadmap for modern dreamers.",
    featured: true,
    amazonUrl: "https://a.co/d/08TUaSdw",
    coverImage: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/IYF-3DBookConstruct-new_49786801.webp",
    formats: ["Hardcover", "Paperback", "Kindle"],
    quote:
      "This book will help you in seeking to discover your core passions before making educational or business decisions.",
  },
  {
    title: "Build Your \"FREE ENERGY\" Solar Charger!",
    year: 2019,
    genre: "DIY · Solar Energy · Technology",
    description:
      "A step-by-step guide to building the SolarTrek kit — one of the best solar chargers available in terms of performance, price, and portability. Learn, prepare, and have your own free energy source.",
    featured: false,
    amazonUrl: "https://a.co/d/0anIs54Y",
    coverImage: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/solar-charger-cover_ea43faed.jpg",
    formats: ["Paperback", "Kindle"],
    quote: "One of the best solar chargers available today in terms of performance, price, and portability.",
  },
  {
    title: "Sonrise A New Tomorrow: Song Book",
    year: "2020",
    genre: "Music · Songbook · Worship",
    description:
      "The official songbook companion to Les's nine multi-award winning original songs from the Sonrise A New Tomorrow album. Lyrics, chord charts, and the stories behind the music.",
    featured: false,
    amazonUrl: "https://a.co/d/0j3Kj9h5",
    coverImage: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/sonrise-songbook-cover_2147ae0c.jpg",
    formats: ["Paperback", "Kindle"],
    quote: "Nine Multi Award Winning Original Songs.",
  },
  {
    title: "Creative Writing & Songwriting 101",
    year: "2020",
    genre: "Writing · Songwriting · Education",
    description:
      "Begin to use these simple principles and techniques to unlock your creative voice. A practical guide for aspiring writers and songwriters at every level.",
    featured: false,
    amazonUrl: "https://a.co/d/04ibwFff",
    coverImage: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/creative-writing-songwriting-101-cover_1a6cb0dc.jpg",
    formats: ["Paperback", "Kindle"],
    quote: "Simple principles that unlock your creative voice.",
  },
  {
    title: "World War One Diary 1918–1919",
    year: "2019",
    genre: "History · Biography · WWI",
    description:
      "The personal diary of Private First Class Lester Allen McPheron — a remarkable first-hand account of service during World War One, preserved and published by Les LaMotte.",
    featured: false,
    amazonUrl: "https://a.co/d/090h2JDR",
    coverImage: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/wwi-diary-cover_ded2a3f7.jpg",
    formats: ["Paperback", "Kindle"],
    quote: "A remarkable first-hand account of service during World War One.",
  },
];

// Curated genre filter categories — each label must match at least one non-featured book genre
const ALL_GENRES = ["All", "Motivational", "DIY", "Music", "Writing", "History"];

export default function Books() {
  const [activeGenre, setActiveGenre] = useState("All");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [lightbox]);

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

  const featured = BOOKS.find((b) => b.featured);

  const rest = useMemo(() => {
    // When a specific genre is active, include ALL books (including featured) that match;
    // otherwise show only non-featured books so the featured panel isn't duplicated.
    let books =
      activeGenre !== "All"
        ? BOOKS.filter((b) =>
            b.genre.toLowerCase().includes(activeGenre.toLowerCase())
          )
        : BOOKS.filter((b) => !b.featured);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      books = books.filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        (b.quote && b.quote.toLowerCase().includes(q))
      );
    }
    books = [...books].sort((a, b) =>
      sortOrder === "newest"
        ? Number(b.year) - Number(a.year)
        : Number(a.year) - Number(b.year)
    );
    return books;
  }, [activeGenre, sortOrder, searchQuery]);

  return (
    <>
      <Helmet>
        <title>Books by Les LaMotte — Author &amp; Imagineer</title>
        <meta name="description" content="Explore Les LaMotte's books on motivation, solar energy, WWII history, and more. Seven published titles to inspire, educate, and empower." />
        <link rel="canonical" href="https://leslamotte.com/books" />
      </Helmet>
      <div
        className="min-h-screen pt-20"
        style={{ background: "var(--color-background)" }}
      >
      {/* ── Page Header ── */}
      <section
        className="pt-4 pb-2 text-center relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.05) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Published Works</span>
          <h1
            className="font-display mb-4"
            style={{
              fontSize: "clamp(3rem, 8vw, 6rem)",
              color: "var(--color-foreground)",
            }}
          >
            BOOKS
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
        </div>
      </section>


      {/* ── Featured Book ── */}
      {featured && (
        <section className="py-2">
          <div className="container">
            <div className="reveal mb-6">
              <span className="gold-badge">Featured Title</span>
            </div>
            <div
              className="reveal grid grid-cols-1 lg:grid-cols-2 gap-12 items-center p-8 md:p-12 rounded-xl relative"
              style={{
                background: "var(--color-card)",
                border: "1px solid oklch(0.82 0.1 75 / 0.3)",
              }}
            >
              {/* Decorative corner accents */}
              <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
              <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
              <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />

              {/* Book cover image — clickable to purchase page */}
              <div className="max-w-xs mx-auto w-full">
                <a
                  href="https://a.co/d/08TUaSdw"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buy Imagineer Your Future on Amazon"
                  className="block group relative"
                >
                  <img
                    src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/IYF-3DBookConstruct-new_49786801.webp"
                    alt="Imagineer Your Future — 3D book render — Les LaMotte"
                    className="w-full rounded-lg shadow-2xl transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}
                  />
                  <div
                    className="absolute inset-0 rounded-lg flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)" }}
                  >
                    <span
                      className="font-sans text-sm font-semibold px-4 py-2 rounded"
                      style={{ background: "var(--color-gold)", color: "#000" }}
                    >
                      Buy on Amazon →
                    </span>
                  </div>
                </a>
              </div>

              {/* Book details */}
              <div>
                <div className="flex items-center flex-wrap gap-3 mb-4">
                  <span
                    className="font-sans text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest"
                    style={{
                      background: "var(--color-gold)",
                      color: "oklch(0.06 0.004 60)",
                      boxShadow: "0 0 12px oklch(0.82 0.1 75 / 0.5)",
                    }}
                  >
                    ★ Bestseller
                  </span>
                  <span className="gold-badge">{featured.year}</span>
                  <span
                    className="font-sans text-xs"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    {featured.genre}
                  </span>
                </div>
                <h2
                  className="font-display mb-4"
                  style={{
                    fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                    color: "var(--color-foreground)",
                  }}
                >
                  {featured.title}
                </h2>
                <blockquote className="pull-quote mb-6 text-base">
                  {featured.quote}
                </blockquote>
                <p
                  className="font-sans text-sm leading-relaxed mb-6"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  {featured.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {featured.formats.map((fmt) => (
                    <span
                      key={fmt}
                      className="font-sans text-xs px-3 py-1 rounded"
                      style={{
                        background: "var(--color-muted)",
                        color: "var(--color-muted-foreground)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="https://heyzine.com/flip-book/df778f6532.html#page/1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-gold inline-flex"
                  >
                    <BookOpen size={16} /> Read Flip Book
                  </a>
                  <a
                    href="https://a.co/d/08TUaSdw"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-gold inline-flex"
                  >
                    Buy on Amazon <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── All Books Grid ── */}
      <section className="py-16 pb-24">
        <div className="container">
          <div className="reveal mb-8">
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
                color: "var(--color-foreground)",
              }}
            >
              ALL TITLES
            </h2>
            <div className="gold-line mt-3" style={{ width: "50px" }} />
          </div>

          {/* ── Search Bar ── */}
          <div className="reveal mb-6">
            <div
              className="flex items-center gap-2 rounded-full px-4 py-2.5 border transition-all duration-200"
              style={{
                borderColor: searchQuery ? "var(--color-gold)" : "var(--color-border)",
                background: "oklch(0.14 0.01 60 / 0.6)",
                maxWidth: "480px",
              }}
            >
              <Search size={15} style={{ color: "var(--color-gold)", flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or keyword…"
                className="flex-1 bg-transparent border-none outline-none font-sans text-sm"
                style={{ color: "var(--color-foreground)" }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="flex items-center justify-center rounded-full transition-opacity duration-150 hover:opacity-70"
                  style={{ color: "var(--color-muted-foreground)" }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* ── Filter & Sort Controls ── */}
          <div className="reveal mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <SlidersHorizontal size={14} style={{ color: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-muted-foreground)" }}>Filter by Genre</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ALL_GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setActiveGenre(genre)}
                  className="font-sans text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                  style={{
                    borderColor: activeGenre === genre ? "var(--color-gold)" : "var(--color-border)",
                    background: activeGenre === genre ? "oklch(0.82 0.1 75 / 0.15)" : "transparent",
                    color: activeGenre === genre ? "var(--color-gold)" : "var(--color-muted-foreground)",
                    fontWeight: activeGenre === genre ? 600 : 400,
                  }}
                >
                  {genre}
                </button>
              ))}
              <button
                onClick={() => setSortOrder((s) => s === "newest" ? "oldest" : "newest")}
                className="ml-auto flex items-center gap-1.5 font-sans text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-muted-foreground)",
                  background: "transparent",
                }}
              >
                <ArrowUpDown size={13} style={{ color: "var(--color-gold)" }} />
                {sortOrder === "newest" ? "Newest First" : "Oldest First"}
              </button>
            </div>
          </div>

          {/* No results */}
          {rest.length === 0 && (
            <div className="text-center py-16">
              <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                {searchQuery
                  ? <>No books match <strong style={{ color: "var(--color-gold)" }}>"{searchQuery}"</strong>.</>  
                  : <>No books found in the <strong style={{ color: "var(--color-gold)" }}>{activeGenre}</strong> genre.</>}
              </p>
              <button
                onClick={() => { setActiveGenre("All"); setSearchQuery(""); }}
                className="btn-outline-gold mt-4 text-xs px-4 py-2"
              >
                Show All Books
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {rest.map((book, i) => (
              <div
                key={book.title}
                className={`dark-card reveal delay-${Math.min((i + 1) * 100, 500)} group/card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_32px_oklch(0.82_0.1_75_/_0.18)]`}
              >
                {/* Book cover mini */}
                <a
                  href={book.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block group relative overflow-hidden transition-all duration-300"
                  style={{ borderBottom: "1px solid var(--color-border)" }}
                >
                  {(book as any).coverImage ? (
                    <img
                      src={(book as any).coverImage}
                      alt={`${book.title} — cover`}
                      className="w-full h-56 object-contain transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:brightness-110"
                      style={{ background: "oklch(0.1 0.004 60)" }}
                    />
                  ) : (
                    <div
                      className="h-40 flex items-center justify-center"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.1 0.004 60) 0%, oklch(0.13 0.007 60) 100%)",
                      }}
                    >
                      <BookOpen size={36} style={{ color: "var(--color-gold-dim)" }} />
                    </div>
                  )}
                  <div
                    className="absolute inset-0 flex items-end justify-center pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 50%)" }}
                  >
                    <span
                      className="font-sans text-xs font-semibold px-3 py-1 rounded"
                      style={{ background: "var(--color-gold)", color: "#000" }}
                    >
                      Buy on Amazon →
                    </span>
                  </div>
                </a>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="gold-badge">{book.year}</span>
                    <span
                      className="font-sans text-xs"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {book.genre.split(" · ")[0]}
                    </span>
                  </div>
                  <h3
                    className="font-display text-lg mb-3 leading-tight"
                    style={{ color: "var(--color-foreground)" }}
                  >
                    {book.title}
                  </h3>
                  <p
                    className="font-sans text-sm leading-relaxed mb-4 line-clamp-3"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    {book.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {book.formats.map((fmt) => (
                      <span
                        key={fmt}
                        className="font-sans text-xs px-2 py-0.5 rounded"
                        style={{
                          background: "var(--color-muted)",
                          color: "var(--color-muted-foreground)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a
                      href="https://heyzine.com/flip-book/df778f6532.html#page/1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-gold inline-flex text-xs px-3 py-1.5"
                    >
                      <BookOpen size={13} /> Read Flip Book
                    </a>
                    <a
                      href={book.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-gold inline-flex text-xs px-3 py-1.5"
                    >
                      Buy on Amazon <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Author Image Gallery ── */}
          <div className="mt-16">
            <div className="text-center mb-8">
              <h2
                className="font-display text-2xl tracking-widest uppercase"
                style={{ color: "var(--color-gold)" }}
              >
                AUTHOR GALLERY
              </h2>
              <div className="gold-line mt-3 mx-auto" style={{ width: "50px" }} />
              <p className="font-sans text-sm mt-3" style={{ color: "var(--color-muted-foreground)" }}>
                Book covers, 3D renders, and author photography
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Book Front Cover */}
              <button
                onClick={() => setLightbox({ src: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/ImagineerFrontPageOnly1-10-2021_5c82bf7d.jpeg", alt: "Imagineer Your Future — front cover artwork" })}
                className="group block overflow-hidden rounded-xl w-full text-left cursor-zoom-in"
                style={{ border: "1px solid var(--color-border)" }}
              >
                <div className="overflow-hidden" style={{ maxHeight: "420px" }}>
                  <img
                    src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/ImagineerFrontPageOnly1-10-2021_5c82bf7d.jpeg"
                    alt="Imagineer Your Future — front cover artwork"
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    style={{ height: "420px", objectPosition: "top" }}
                  />
                </div>
                <div
                  className="p-3 text-center"
                  style={{ background: "var(--color-card)", borderTop: "1px solid var(--color-border)" }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--color-gold)" }}>
                    Front Cover — Click to Enlarge
                  </span>
                </div>
              </button>

              {/* 3D Book Render */}
              <button
                onClick={() => setLightbox({ src: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/IYF-3DBookConstruct-new_49786801.webp", alt: "Imagineer Your Future — 3D book render" })}
                className="group block overflow-hidden rounded-xl w-full text-left cursor-zoom-in"
                style={{ border: "1px solid var(--color-border)" }}
              >
                <div className="overflow-hidden" style={{ maxHeight: "420px" }}>
                  <img
                    src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/IYF-3DBookConstruct-new_49786801.webp"
                    alt="Imagineer Your Future — 3D book render"
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    style={{ height: "420px", objectFit: "contain", background: "oklch(0.1 0.004 60)" }}
                  />
                </div>
                <div
                  className="p-3 text-center"
                  style={{ background: "var(--color-card)", borderTop: "1px solid var(--color-border)" }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--color-gold)" }}>
                    3D Book Render — Click to Enlarge
                  </span>
                </div>
              </button>

              {/* Author Photo */}
              <button
                onClick={() => setLightbox({ src: "https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/LesHollywoodTuxEyeF.remini-enhanced_d4f7145d.jpeg", alt: "Les LaMotte — author photo" })}
                className="group block overflow-hidden rounded-xl w-full text-left cursor-zoom-in"
                style={{ border: "1px solid var(--color-border)" }}
              >
                <div className="overflow-hidden" style={{ maxHeight: "420px" }}>
                  <img
                    src="https://d2xsxph8kpxj0f.cloudfront.net/310519663211654017/BEF25Ss4r8FxWcMNMrcGxy/LesHollywoodTuxEyeF.remini-enhanced_d4f7145d.jpeg"
                    alt="Les LaMotte — author photo"
                    className="w-full object-contain group-hover:scale-105 transition-transform duration-500"
                    style={{ height: "420px", background: "oklch(0.08 0.004 60)" }}
                  />
                </div>
                <div
                  className="p-3 text-center"
                  style={{ background: "var(--color-card)", borderTop: "1px solid var(--color-border)" }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--color-gold)" }}>
                    Les LaMotte — Click to Enlarge
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── SolarTrek Callout ── */}
      <section
        className="py-16 reveal"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div
            className="flex flex-col md:flex-row items-center gap-8 p-8 md:p-10 rounded-xl relative"
            style={{
              background: "var(--color-card)",
              border: "1px solid oklch(0.82 0.1 75 / 0.3)",
              boxShadow: "0 0 40px oklch(0.82 0.1 75 / 0.06)",
            }}
          >
            {/* Gold corner accents */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />

            {/* Icon */}
            <div
              className="flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: "oklch(0.82 0.1 75 / 0.1)",
                border: "1px solid oklch(0.82 0.1 75 / 0.3)",
              }}
            >
              <Zap size={28} style={{ color: "var(--color-gold)" }} />
            </div>

            {/* Text */}
            <div className="flex-1 text-center md:text-left">
              <span className="gold-badge mb-3 inline-block">DIY Solar Energy</span>
              <h3
                className="font-display text-2xl mb-2"
                style={{ color: "var(--color-foreground)" }}
              >
                EXPLORE SOLARTREK
              </h3>
              <p
                className="font-sans text-sm leading-relaxed"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                The book comes to life with the full SolarTrek program — hands-on workshops,
                kits, and DIY free energy solutions Les has been teaching since 2010.
              </p>
            </div>

            {/* CTA */}
            <Link href="/solartrek" className="btn-outline-gold inline-flex flex-shrink-0">
              Discover SolarTrek <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        className="py-16 text-center reveal"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-xl">
          <h3
            className="font-display text-3xl mb-4"
            style={{ color: "var(--color-foreground)" }}
          >
            WANT LES TO SPEAK?
          </h3>
          <p
            className="font-sans text-sm mb-6"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Book Les for your next event, conference, or workshop.
          </p>
          <NavLink href="/contact" className="btn-outline-gold inline-flex">
            Contact Les <ArrowRight size={18} />
          </NavLink>
        </div>
      </section>

      {/* ── Lightbox Overlay ── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.92)" }}
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
        >
          {/* Close button */}
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200"
            style={{ background: "oklch(0.15 0.004 60)", border: "1px solid var(--color-border)", color: "var(--color-foreground)" }}
            aria-label="Close lightbox"
          >
            <X size={20} />
          </button>
          {/* Image */}
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            className="max-w-full max-h-[90vh] rounded-lg shadow-2xl"
            style={{ border: "1px solid oklch(0.82 0.1 75 / 0.3)", objectFit: "contain" }}
            onClick={(e) => e.stopPropagation()}
          />
          {/* Caption */}
          <p
            className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-xs tracking-widest uppercase"
            style={{ color: "var(--color-gold)" }}
          >
            {lightbox.alt}
          </p>
        </div>
      )}

      {/* ── Back to Top ── */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className="fixed bottom-8 right-8 z-50 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all duration-300"
        style={{
          background: "var(--color-gold)",
          color: "oklch(0.06 0.004 60)",
          opacity: showBackToTop ? 1 : 0,
          pointerEvents: showBackToTop ? "auto" : "none",
          transform: showBackToTop ? "translateY(0) scale(1)" : "translateY(16px) scale(0.85)",
        }}
      >
        <ArrowUp size={18} strokeWidth={2.5} />
      </button>
      </div>
    </>
  );
}
