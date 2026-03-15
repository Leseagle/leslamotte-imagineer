import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Music, ExternalLink, ShoppingCart, Headphones, Radio, Award, Play, CreditCard, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const ALBUMS = [
  {
    title: "Sunrise: A New Tomorrow",
    year: "2022",
    description: "Les LaMotte's award-winning gospel album. Winner of the AKA PIMA Gospel Album of the Year. A powerful collection of original songs blending country, gospel, and inspirational themes.",
    tracks: ["Sunrise", "A New Tomorrow", "Walk By Faith", "Imagineer Your Future", "His Amazing Grace", "Rise Up", "New Day Dawning", "Stand Firm"],
    badge: "AKA PIMA Award Winner",
    badgeColor: "gold",
    streamLinks: [
      { name: "Spotify", url: "https://open.spotify.com/search/Les%20LaMotte", icon: "🎵" },
      { name: "Apple Music", url: "https://music.apple.com/search?term=Les+LaMotte", icon: "🎵" },
      { name: "Amazon Music", url: "https://music.amazon.com/search/Les+LaMotte", icon: "🎵" },
      { name: "YouTube Music", url: "https://music.youtube.com/search?q=Les+LaMotte", icon: "🎵" },
    ],
    buyLinks: [
      { name: "Amazon", url: "https://www.amazon.com/s?k=Les+LaMotte+Sunrise", icon: "🛒" },
      { name: "iTunes", url: "https://music.apple.com/search?term=Les+LaMotte", icon: "🛒" },
    ],
    stripeProductId: "album-sunrise",
    price: "$9.99",
  },
  {
    title: "Gospel Inspirations",
    year: "2019",
    description: "A heartfelt collection of gospel standards and original compositions. Les brings his signature blend of country warmth and spiritual depth to timeless hymns and new inspirational songs.",
    tracks: ["Amazing Grace (New Arrangement)", "How Great Thou Art", "Blessed Assurance", "In The Garden", "His Eye Is On The Sparrow", "I'll Fly Away"],
    badge: "Fan Favorite",
    badgeColor: "burgundy",
    streamLinks: [
      { name: "Spotify", url: "https://open.spotify.com/search/Les%20LaMotte", icon: "🎵" },
      { name: "Apple Music", url: "https://music.apple.com/search?term=Les+LaMotte", icon: "🎵" },
    ],
    buyLinks: [
      { name: "Amazon", url: "https://www.amazon.com/s?k=Les+LaMotte+Gospel", icon: "🛒" },
    ],
    stripeProductId: "album-gospel",
    price: "$9.99",
  },
  {
    title: "Country Roads & Faith",
    year: "2016",
    description: "Les's debut album that launched his music career. A deeply personal record exploring themes of faith, family, and the American spirit through original country-gospel songwriting.",
    tracks: ["Country Roads", "Faith Like A Mustard Seed", "Home Is Where The Heart Is", "Mama's Prayer", "Sunday Morning", "Simple Man"],
    badge: "Debut Album",
    badgeColor: "muted",
    streamLinks: [
      { name: "Spotify", url: "https://open.spotify.com/search/Les%20LaMotte", icon: "🎵" },
      { name: "Apple Music", url: "https://music.apple.com/search?term=Les+LaMotte", icon: "🎵" },
    ],
    buyLinks: [
      { name: "Amazon", url: "https://www.amazon.com/s?k=Les+LaMotte+Country", icon: "🛒" },
    ],
    stripeProductId: "album-country",
    price: "$9.99",
  },
];

const STREAMING_PLATFORMS = [
  { name: "Spotify", url: "https://open.spotify.com/search/Les%20LaMotte", color: "#1DB954", description: "Stream all albums" },
  { name: "Apple Music", url: "https://music.apple.com/search?term=Les+LaMotte", color: "#FC3C44", description: "Stream & download" },
  { name: "Amazon Music", url: "https://music.amazon.com/search/Les+LaMotte", color: "#00A8E1", description: "Prime members free" },
  { name: "YouTube Music", url: "https://music.youtube.com/search?q=Les+LaMotte", color: "#FF0000", description: "Free with ads" },
  { name: "Pandora", url: "https://www.pandora.com/search/Les%20LaMotte/all", color: "#3668FF", description: "Radio & on-demand" },
  { name: "iHeart Radio", url: "https://www.iheart.com/search/?keywords=Les+LaMotte", color: "#C6002B", description: "Free streaming" },
];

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

function BuyDirectButton({ productId, label = "Buy Direct" }: { productId: string; label?: string }) {
  const [loading, setLoading] = useState(false);
  const createCheckout = trpc.shop.createCheckout.useMutation();

  const handleBuy = async () => {
    setLoading(true);
    try {
      toast.info("Redirecting to secure checkout…");
      const { url } = await createCheckout.mutateAsync({
        productId,
        origin: window.location.origin,
        quantity: 1,
      });
      window.open(url, "_blank");
    } catch {
      toast.error("Could not open checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBuy}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded font-sans text-xs font-semibold tracking-wide transition-all duration-200 disabled:opacity-60"
      style={{ background: "oklch(0.82 0.1 75)", color: "oklch(0.12 0.008 60)" }}
    >
      {loading ? <Loader2 size={11} className="animate-spin" /> : <CreditCard size={11} />}
      {loading ? "Opening…" : label}
    </button>
  );
}

export default function MusicStore() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Page Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.38 0.12 10 / 0.6), transparent)",
          }}
        />
        <div className="container relative z-10 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "oklch(0.82 0.1 75 / 0.08)" }}
          >
            <Music size={12} /> Music Store
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
            THE MUSIC
          </h1>
          <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-8" style={{ color: "var(--color-gold)" }}>
            "Award-winning gospel and country-inspirational music from the heart"
          </p>
          <p className="font-sans text-base max-w-xl mx-auto" style={{ color: "var(--color-muted)" }}>
            Stream, download, or purchase Les LaMotte's complete discography. Available on all major platforms.
          </p>
        </div>
      </section>

      {/* Streaming Platforms Grid */}
      <RevealSection>
        <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
                <Headphones size={18} style={{ color: "var(--color-gold)" }} />
                <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
              </div>
              <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
                STREAM EVERYWHERE
              </h2>
              <p className="font-sans text-sm" style={{ color: "var(--color-muted)" }}>
                Available on all major streaming platforms
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {STREAMING_PLATFORMS.map((platform) => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-3 p-5 rounded-lg border transition-all duration-300 hover:-translate-y-1"
                  style={{
                    borderColor: "var(--color-border)",
                    background: "var(--color-surface)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = platform.color;
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${platform.color}22`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                >
                  <Play size={20} style={{ color: platform.color }} />
                  <div className="text-center">
                    <div className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
                      {platform.name}
                    </div>
                    <div className="font-sans text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                      {platform.description}
                    </div>
                  </div>
                  <ExternalLink size={12} style={{ color: "var(--color-muted)" }} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Albums */}
      <section className="py-16">
        <div className="container">
          <RevealSection>
            <div className="text-center mb-16">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
                <Award size={18} style={{ color: "var(--color-gold)" }} />
                <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
              </div>
              <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
                DISCOGRAPHY
              </h2>
              <p className="font-sans text-sm" style={{ color: "var(--color-muted)" }}>
                Three albums of original gospel and country-inspirational music
              </p>
            </div>
          </RevealSection>

          <div className="space-y-12">
            {ALBUMS.map((album, i) => (
              <RevealSection key={album.title}>
                <div
                  className="rounded-xl border overflow-hidden"
                  style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
                >
                  <div className="grid md:grid-cols-5 gap-0">
                    {/* Album Art Placeholder */}
                    <div
                      className="md:col-span-2 relative min-h-64 flex items-center justify-center"
                      style={{
                        background: i === 0
                          ? "linear-gradient(135deg, oklch(0.38 0.12 10 / 0.4), oklch(0.12 0.008 60))"
                          : i === 1
                          ? "linear-gradient(135deg, oklch(0.25 0.06 260 / 0.4), oklch(0.12 0.008 60))"
                          : "linear-gradient(135deg, oklch(0.25 0.04 150 / 0.4), oklch(0.12 0.008 60))",
                      }}
                    >
                      <div className="text-center p-8">
                        <Music size={48} style={{ color: "var(--color-gold)", opacity: 0.6 }} className="mx-auto mb-4" />
                        <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                          {album.title.split(":")[0]}
                        </div>
                        {album.title.includes(":") && (
                          <div className="font-serif italic text-sm mt-1" style={{ color: "var(--color-gold)" }}>
                            {album.title.split(":")[1].trim()}
                          </div>
                        )}
                        <div className="font-sans text-xs mt-3 tracking-widest uppercase" style={{ color: "var(--color-muted)" }}>
                          {album.year}
                        </div>
                        {album.badge && (
                          <div
                            className="inline-block mt-4 px-3 py-1 rounded-full text-xs font-sans tracking-wide"
                            style={{
                              background: album.badgeColor === "gold" ? "oklch(0.82 0.1 75 / 0.15)" : album.badgeColor === "burgundy" ? "oklch(0.38 0.12 10 / 0.2)" : "oklch(0.3 0.005 60 / 0.4)",
                              color: album.badgeColor === "gold" ? "var(--color-gold)" : album.badgeColor === "burgundy" ? "oklch(0.75 0.1 10)" : "var(--color-muted)",
                              border: `1px solid ${album.badgeColor === "gold" ? "oklch(0.82 0.1 75 / 0.3)" : album.badgeColor === "burgundy" ? "oklch(0.38 0.12 10 / 0.4)" : "var(--color-border)"}`,
                            }}
                          >
                            {album.badge}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Album Details */}
                    <div className="md:col-span-3 p-8">
                      <h3 className="font-display text-2xl md:text-3xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
                        {album.title}
                      </h3>
                      <p className="font-sans text-sm mb-6 leading-relaxed" style={{ color: "var(--color-muted)" }}>
                        {album.description}
                      </p>

                      {/* Track List */}
                      <div className="mb-6">
                        <div className="font-sans text-xs tracking-widest uppercase mb-3" style={{ color: "var(--color-gold)" }}>
                          Track Listing
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          {album.tracks.map((track, ti) => (
                            <div key={track} className="flex items-center gap-2 font-sans text-sm" style={{ color: "var(--color-muted)" }}>
                              <span className="text-xs" style={{ color: "var(--color-gold)", opacity: 0.6 }}>{String(ti + 1).padStart(2, "0")}</span>
                              {track}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Stream & Buy Links */}
                      <div className="space-y-4">
                        <div>
                          <div className="font-sans text-xs tracking-widest uppercase mb-2" style={{ color: "var(--color-gold)" }}>
                            Stream Now
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {album.streamLinks.map((link) => (
                              <a
                                key={link.name}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-sans text-xs transition-all duration-200 hover:border-[oklch(0.82_0.1_75)] hover:text-[oklch(0.82_0.1_75)]"
                                style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
                              >
                                <Play size={10} /> {link.name}
                              </a>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="font-sans text-xs tracking-widest uppercase mb-2" style={{ color: "var(--color-gold)" }}>
                            Purchase
                          </div>
                          <div className="flex flex-wrap gap-2 items-center">
                            {/* Buy Direct via Stripe */}
                            <BuyDirectButton productId={album.stripeProductId} label={`Buy Direct — ${album.price}`} />
                            {/* External buy links */}
                            {album.buyLinks.map((link) => (
                              <a
                                key={link.name}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs font-medium transition-all duration-200"
                                style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-gold)"; (e.currentTarget as HTMLElement).style.color = "var(--color-gold)"; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"; (e.currentTarget as HTMLElement).style.color = "var(--color-muted)"; }}
                              >
                                <ShoppingCart size={11} /> {link.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <RevealSection>
        <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container text-center">
            <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
              HEAR LES LIVE
            </h2>
            <p className="font-sans text-base mb-8 max-w-xl mx-auto" style={{ color: "var(--color-muted)" }}>
              Book Les for your next event — church services, corporate events, conferences, and more.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/speaking"
                className="inline-flex items-center gap-2 px-8 py-3 rounded font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200"
                style={{ background: "var(--color-cta)", color: "#fff" }}
              >
                Book Les to Perform
              </Link>
              <Link
                href="/music"
                className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200"
                style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
              >
                Music & Awards
              </Link>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
