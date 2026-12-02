import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import NavLink from "@/components/NavLink";
import {
  Music,
  ExternalLink,
  ShoppingCart,
  Headphones,
  Award,
  Play,
  Pause,
  CreditCard,
  Loader2,
  Plus,
  Check,
  Trash2,
  X,
  Disc3,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const STREAMING_PLATFORMS = [
  { name: "Spotify", url: "https://open.spotify.com/search/Les%20LaMotte", color: "#1DB954", description: "Stream all albums" },
  { name: "Apple Music", url: "https://music.apple.com/search?term=Les+LaMotte", color: "#FC3C44", description: "Stream & download" },
  { name: "Amazon Music", url: "https://music.amazon.com/search/Les+LaMotte", color: "#00A8E1", description: "Prime members free" },
  { name: "YouTube Music", url: "https://music.youtube.com/search?q=Les+LaMotte", color: "#FF0000", description: "Free with ads" },
  { name: "Pandora", url: "https://www.pandora.com/search/Les%20LaMotte/all", color: "#3668FF", description: "Radio & on-demand" },
  { name: "iHeart Radio", url: "https://www.iheart.com/search/?keywords=Les+LaMotte", color: "#C6002B", description: "Free streaming" },
];

type CartItem = {
  key: string;
  type: "album" | "track";
  id: number;
  title: string;
  subtitle?: string;
  priceInCents: number;
};

function formatPrice(cents: number | null | undefined): string | null {
  if (cents == null || cents <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

function editionLabel(editionType?: string | null): string | null {
  if (!editionType || editionType === "original") return null;
  if (editionType === "redo") return "New Redo Edition";
  if (editionType === "remastered") return "Remastered";
  if (editionType === "deluxe") return "Deluxe Edition";
  return editionType;
}

export default function MusicStore() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { data: catalog, isLoading } = trpc.music.listCatalog.useQuery();
  const createCheckout = trpc.music.createCheckout.useMutation();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOutKey, setCheckingOutKey] = useState<string | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const togglePreview = (trackId: number, previewUrl: string) => {
    if (playingTrackId === trackId) {
      audioRef.current?.pause();
      setPlayingTrackId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(previewUrl);
    audio.onended = () => setPlayingTrackId(null);
    audio.onerror = () => {
      setPlayingTrackId(null);
      toast.error("Preview could not be played.");
    };
    audio.play().catch(() => {
      setPlayingTrackId(null);
      toast.error("Preview could not be played.");
    });
    audioRef.current = audio;
    setPlayingTrackId(trackId);
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      if (prev.some((x) => x.key === item.key)) {
        toast.info(`"${item.title}" is already in your cart.`);
        return prev;
      }
      toast.success(`Added "${item.title}" to cart.`);
      return [...prev, item];
    });
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((x) => x.key !== key));
  };

  const handleInstantBuy = async (item: { type: "album" | "track"; id: number; key: string }) => {
    setCheckingOutKey(item.key);
    try {
      toast.info("Opening secure checkout…");
      const { url } = await createCheckout.mutateAsync({
        items: [{ type: item.type, id: item.id }],
        origin: window.location.origin,
      });
      window.location.href = url;
    } catch (err: any) {
      toast.error(err?.message || "Could not open checkout. Please try again.");
    } finally {
      setCheckingOutKey(null);
    }
  };

  const handleCartCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOutKey("cart");
    try {
      toast.info("Opening secure checkout…");
      const { url } = await createCheckout.mutateAsync({
        items: cart.map((c) => ({ type: c.type, id: c.id })),
        origin: window.location.origin,
      });
      window.location.href = url;
    } catch (err: any) {
      toast.error(err?.message || "Could not open checkout. Please try again.");
    } finally {
      setCheckingOutKey(null);
    }
  };

  const cartTotalCents = cart.reduce((sum, item) => sum + item.priceInCents, 0);
  const albums = catalog?.albums ?? [];
  const singles = catalog?.standaloneSingles ?? [];

  return (
    <>
      <Helmet>
        <title>Music Store — Les LaMotte Official Digital Albums &amp; Singles</title>
        <meta
          name="description"
          content="Stream or purchase digital albums and singles by Les LaMotte, including Sonrise: A New Tomorrow, Gospel Inspirations, and Country Roads &amp; Faith."
        />
        <link rel="canonical" href="https://leslamotte.com/music-store" />
      </Helmet>
      <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
        {/* Page Hero */}
        <section className="relative pt-32 pb-16 overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(107,26,36,0.6), transparent)",
            }}
          />
          <div className="container relative z-10 text-center">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
              style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "rgba(212,168,67,0.08)" }}
            >
              <Music size={12} /> Official Digital Store
            </div>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
              MUSIC STORE
            </h1>
            <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-6" style={{ color: "var(--color-gold)" }}>
              "Award-winning gospel and country-inspirational music from the heart"
            </p>
            <p className="font-sans text-base max-w-xl mx-auto mb-6" style={{ color: "var(--color-muted-foreground)" }}>
              Purchase complete digital albums like <em>Sonrise: A New Tomorrow</em> or individual songs directly from Les LaMotte, or listen on your favorite streaming platform.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <NavLink
                href="/music"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-200"
                style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
              >
                <Award size={13} /> Music &amp; Awards Story
              </NavLink>
            </div>
          </div>
        </section>

      {/* Streaming Platforms Grid */}
      <section className="py-12 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
              <Headphones size={18} style={{ color: "var(--color-gold)" }} />
              <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
            </div>
            <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
              STREAM EVERYWHERE
            </h2>
            <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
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
              >
                <Play size={20} style={{ color: platform.color }} />
                <div className="text-center">
                  <div className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
                    {platform.name}
                  </div>
                  <div className="font-sans text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
                    {platform.description}
                  </div>
                </div>
                <ExternalLink size={12} style={{ color: "var(--color-muted-foreground)" }} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Albums & Individual Songs */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
              <Award size={18} style={{ color: "var(--color-gold)" }} />
              <div className="h-px flex-1 max-w-16" style={{ background: "var(--color-gold)" }} />
            </div>
            <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
              ALBUMS &amp; INDIVIDUAL SONGS
            </h2>
            <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
              Buy a complete digital album or pick individual songs à la carte
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 size={32} className="animate-spin" style={{ color: "var(--color-gold)" }} />
            </div>
          ) : (
            <div className="space-y-12">
              {albums.map((album, i) => {
                const albumPriceStr = formatPrice(album.priceInCents);
                const albumKey = `album-${album.id}`;
                const inCart = cart.some((c) => c.key === albumKey);
                const edition = editionLabel(album.editionType);

                return (
                  <div
                    key={album.id}
                    className="rounded-xl border overflow-hidden"
                    style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
                  >
                    <div className="grid md:grid-cols-5 gap-0">
                      {/* Album Art */}
                      <div
                        className="md:col-span-2 relative min-h-64 flex items-center justify-center overflow-hidden"
                        style={{
                          background:
                            i % 3 === 0
                              ? "linear-gradient(135deg, rgba(107,26,36,0.45), #1e1b17)"
                              : i % 3 === 1
                              ? "linear-gradient(135deg, rgba(20,40,80,0.45), #1e1b17)"
                              : "linear-gradient(135deg, rgba(20,50,40,0.45), #1e1b17)",
                        }}
                      >
                        {album.coverImageUrl ? (
                          <img
                            src={album.coverImageUrl}
                            alt={album.title}
                            className="w-full h-full object-cover min-h-72"
                          />
                        ) : (
                          <div className="text-center p-8">
                            <Disc3 size={52} style={{ color: "var(--color-gold)", opacity: 0.7 }} className="mx-auto mb-4" />
                            <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                              {album.title.split(":")[0]}
                            </div>
                            {album.title.includes(":") && (
                              <div className="font-serif italic text-sm mt-1" style={{ color: "var(--color-gold)" }}>
                                {album.title.split(":")[1].trim()}
                              </div>
                            )}
                            <div className="font-sans text-xs mt-3 tracking-widest uppercase" style={{ color: "var(--color-muted-foreground)" }}>
                              {album.year || "Album"} · {album.tracks.length} {album.tracks.length === 1 ? "Song" : "Songs"}
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center mt-4">
                              {album.badge && (
                                <span
                                  className="inline-block px-3 py-1 rounded-full text-xs font-sans tracking-wide"
                                  style={{
                                    background:
                                      album.badgeColor === "gold"
                                        ? "rgba(212,168,67,0.15)"
                                        : album.badgeColor === "burgundy"
                                        ? "rgba(107,26,36,0.25)"
                                        : "rgba(70,67,64,0.4)",
                                    color:
                                      album.badgeColor === "gold"
                                        ? "var(--color-gold)"
                                        : album.badgeColor === "burgundy"
                                        ? "#e07070"
                                        : "var(--color-muted-foreground)",
                                    border: "1px solid rgba(212,168,67,0.25)",
                                  }}
                                >
                                  {album.badge}
                                </span>
                              )}
                              {edition && (
                                <span
                                  className="inline-block px-3 py-1 rounded-full text-xs font-sans tracking-wide"
                                  style={{
                                    background: "rgba(212,168,67,0.18)",
                                    color: "#d4a843",
                                    border: "1px solid rgba(212,168,67,0.35)",
                                  }}
                                >
                                  {edition}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Album Details + Individual Track Purchase List */}
                      <div className="md:col-span-3 p-6 md:p-8 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                            <div>
                              <h3 className="font-display text-2xl md:text-3xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                                {album.title}
                              </h3>
                              {album.subtitle && (
                                <p className="font-serif italic text-sm mt-0.5" style={{ color: "var(--color-gold)" }}>
                                  {album.subtitle}
                                </p>
                              )}
                            </div>
                            {/* Whole Album Purchase Controls */}
                            <div className="flex flex-wrap items-center gap-2">
                              {albumPriceStr && album.priceInCents ? (
                                <>
                                  <button
                                    onClick={() => handleInstantBuy({ type: "album", id: album.id, key: albumKey })}
                                    disabled={checkingOutKey === albumKey}
                                    className="btn-outline-gold px-4 py-2 text-xs disabled:opacity-60"
                                  >
                                    {checkingOutKey === albumKey ? (
                                      <Loader2 size={12} className="animate-spin" />
                                    ) : (
                                      <CreditCard size={12} />
                                    )}
                                    Buy Full Album — {albumPriceStr}
                                  </button>
                                  <button
                                    onClick={() =>
                                      addToCart({
                                        key: albumKey,
                                        type: "album",
                                        id: album.id,
                                        title: `${album.title} (Full Album)`,
                                        subtitle: `${album.tracks.length} tracks`,
                                        priceInCents: album.priceInCents!,
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border font-sans text-xs transition-all"
                                    style={{
                                      borderColor: inCart ? "#d4a843" : "var(--color-border)",
                                      color: inCart ? "#d4a843" : "var(--color-muted-foreground)",
                                      background: inCart ? "rgba(212,168,67,0.1)" : "transparent",
                                    }}
                                  >
                                    {inCart ? <Check size={12} /> : <Plus size={12} />}
                                    {inCart ? "In Cart" : "Add to Cart"}
                                  </button>
                                </>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-sans text-xs"
                                  style={{
                                    borderColor: "var(--color-border)",
                                    color: "var(--color-muted-foreground)",
                                    background: "rgba(255,255,255,0.03)",
                                  }}
                                >
                                  Album Price Coming Soon
                                </span>
                              )}
                            </div>
                          </div>

                          {album.description && (
                            <p className="font-sans text-sm mb-6 leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                              {album.description}
                            </p>
                          )}

                          {/* Individual Tracks */}
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>
                                Track Listing ({album.tracks.length})
                              </span>
                              <span className="font-sans text-[11px]" style={{ color: "var(--color-muted-foreground)" }}>
                                Buy whole album or individual songs
                              </span>
                            </div>

                            {album.tracks.length === 0 ? (
                              <p className="font-sans text-xs italic py-3" style={{ color: "var(--color-muted-foreground)" }}>
                                Tracks will appear here once added in Admin → Music Store.
                              </p>
                            ) : (
                              <div className="divide-y rounded-lg border overflow-hidden" style={{ borderColor: "var(--color-border)" }}>
                                {album.tracks.map((track, ti) => {
                                  const trackPriceStr = formatPrice(track.priceInCents);
                                  const trackKey = `track-${track.id}`;
                                  const trackInCart = cart.some((c) => c.key === trackKey);
                                  const isPlaying = playingTrackId === track.id;

                                  return (
                                    <div
                                      key={track.id}
                                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors hover:bg-white/[0.02]"
                                      style={{ borderColor: "var(--color-border)" }}
                                    >
                                      <div className="flex items-center gap-3 min-w-0">
                                        {track.previewUrl ? (
                                          <button
                                            onClick={() => togglePreview(track.id, track.previewUrl!)}
                                            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border"
                                            style={{
                                              borderColor: "rgba(212,168,67,0.4)",
                                              color: "#d4a843",
                                              background: isPlaying ? "rgba(212,168,67,0.18)" : "transparent",
                                            }}
                                            title={isPlaying ? "Pause preview" : "Play preview"}
                                          >
                                            {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                                          </button>
                                        ) : (
                                          <span
                                            className="w-6 text-center font-mono text-xs shrink-0"
                                            style={{ color: "var(--color-gold)", opacity: 0.7 }}
                                          >
                                            {String(track.trackNumber || ti + 1).padStart(2, "0")}
                                          </span>
                                        )}
                                        <div className="min-w-0">
                                          <div className="font-sans text-sm truncate" style={{ color: "var(--color-foreground)" }}>
                                            {track.title}
                                          </div>
                                          {track.duration && (
                                            <div className="font-sans text-[11px]" style={{ color: "var(--color-muted-foreground)" }}>
                                              {track.duration}
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* Per-song purchase button */}
                                      <div className="flex items-center gap-2 shrink-0">
                                        {track.isSingle && trackPriceStr && track.priceInCents ? (
                                          <>
                                            <button
                                              onClick={() => handleInstantBuy({ type: "track", id: track.id, key: trackKey })}
                                              disabled={checkingOutKey === trackKey}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border font-sans text-xs transition-all hover:border-[#d4a843] hover:text-[#d4a843] disabled:opacity-60"
                                              style={{ borderColor: "rgba(212,168,67,0.35)", color: "#d4a843" }}
                                            >
                                              {checkingOutKey === trackKey ? (
                                                <Loader2 size={10} className="animate-spin" />
                                              ) : (
                                                <CreditCard size={10} />
                                              )}
                                              {trackPriceStr}
                                            </button>
                                            <button
                                              onClick={() =>
                                                addToCart({
                                                  key: trackKey,
                                                  type: "track",
                                                  id: track.id,
                                                  title: track.title,
                                                  subtitle: album.title,
                                                  priceInCents: track.priceInCents!,
                                                })
                                              }
                                              className="w-7 h-7 rounded border flex items-center justify-center transition-all"
                                              style={{
                                                borderColor: trackInCart ? "#d4a843" : "var(--color-border)",
                                                color: trackInCart ? "#d4a843" : "var(--color-muted-foreground)",
                                              }}
                                              title={trackInCart ? "In Cart" : "Add song to cart"}
                                            >
                                              {trackInCart ? <Check size={12} /> : <Plus size={12} />}
                                            </button>
                                          </>
                                        ) : (
                                          <span className="font-sans text-[11px]" style={{ color: "var(--color-muted-foreground)", opacity: 0.7 }}>
                                            Price TBD
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Standalone Singles Section */}
              {singles.length > 0 && (
                <div
                  className="rounded-xl border p-6 md:p-8"
                  style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-display text-2xl md:text-3xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                        SINGLES &amp; INDIVIDUAL RELEASES
                      </h3>
                      <p className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
                        Standalone songs available for direct download
                      </p>
                    </div>
                  </div>
                  <div className="divide-y rounded-lg border overflow-hidden" style={{ borderColor: "var(--color-border)" }}>
                    {singles.map((track, idx) => {
                      const trackPriceStr = formatPrice(track.priceInCents);
                      const trackKey = `track-${track.id}`;
                      const trackInCart = cart.some((c) => c.key === trackKey);
                      const isPlaying = playingTrackId === track.id;

                      return (
                        <div key={track.id} className="px-4 py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            {track.previewUrl ? (
                              <button
                                onClick={() => togglePreview(track.id, track.previewUrl!)}
                                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
                                style={{ borderColor: "rgba(212,168,67,0.4)", color: "#d4a843" }}
                              >
                                {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                              </button>
                            ) : (
                              <span className="w-6 text-center font-mono text-xs" style={{ color: "var(--color-gold)" }}>
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="font-sans text-sm font-medium truncate" style={{ color: "var(--color-foreground)" }}>
                                {track.title}
                              </div>
                              {track.duration && (
                                <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                                  {track.duration}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {trackPriceStr && track.priceInCents ? (
                              <>
                                <button
                                  onClick={() => handleInstantBuy({ type: "track", id: track.id, key: trackKey })}
                                  disabled={checkingOutKey === trackKey}
                                  className="btn-outline-gold px-3 py-1.5 text-xs"
                                >
                                  Buy — {trackPriceStr}
                                </button>
                                <button
                                  onClick={() =>
                                    addToCart({
                                      key: trackKey,
                                      type: "track",
                                      id: track.id,
                                      title: track.title,
                                      subtitle: "Single",
                                      priceInCents: track.priceInCents!,
                                    })
                                  }
                                  className="w-8 h-8 rounded border flex items-center justify-center"
                                  style={{
                                    borderColor: trackInCart ? "#d4a843" : "var(--color-border)",
                                    color: trackInCart ? "#d4a843" : "var(--color-muted-foreground)",
                                  }}
                                >
                                  {trackInCart ? <Check size={13} /> : <Plus size={13} />}
                                </button>
                              </>
                            ) : (
                              <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                                Price Coming Soon
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-3 px-5 py-3.5 rounded-full shadow-2xl font-sans text-sm font-semibold transition-transform hover:scale-105"
            style={{
              background: "#d4a843",
              color: "#161410",
            }}
          >
            <ShoppingCart size={18} />
            <span>
              Cart ({cart.length}) · {formatPrice(cartTotalCents)}
            </span>
          </button>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(0,0,0,0.65)" }}>
          <div
            className="w-full max-w-md h-full flex flex-col border-l p-6 overflow-y-auto"
            style={{ background: "#161410", borderColor: "var(--color-border)" }}
          >
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} style={{ color: "#d4a843" }} />
                <h3 className="font-display text-xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                  YOUR MUSIC CART
                </h3>
              </div>
              <button onClick={() => setCartOpen(false)} style={{ color: "var(--color-muted-foreground)" }}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 py-4 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="p-3.5 rounded-lg border flex items-center justify-between gap-3"
                  style={{ borderColor: "var(--color-border)", background: "#231f1b" }}
                >
                  <div className="min-w-0">
                    <div className="font-sans text-sm font-medium truncate" style={{ color: "var(--color-foreground)" }}>
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-sans text-sm font-semibold" style={{ color: "#d4a843" }}>
                      {formatPrice(item.priceInCents)}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="p-1 rounded hover:bg-white/5"
                      style={{ color: "var(--color-muted-foreground)" }}
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t space-y-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                  Total ({cart.length} {cart.length === 1 ? "item" : "items"})
                </span>
                <span className="font-display text-2xl tracking-wider" style={{ color: "#d4a843" }}>
                  {formatPrice(cartTotalCents)}
                </span>
              </div>
              <button
                onClick={handleCartCheckout}
                disabled={checkingOutKey === "cart"}
                className="w-full py-3 rounded font-sans text-sm font-semibold tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: "#d4a843", color: "#161410" }}
              >
                {checkingOutKey === "cart" ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                {checkingOutKey === "cart" ? "Opening Checkout…" : "Proceed to Checkout"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CTA */}
      <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container text-center">
          <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
            HEAR LES LIVE
          </h2>
          <p className="font-sans text-base mb-8 max-w-xl mx-auto" style={{ color: "var(--color-muted-foreground)" }}>
            Book Les for your next event — church services, corporate events, conferences, and more.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <NavLink href="/speaking" className="btn-outline-gold px-8 py-3">
              Book Les to Perform
            </NavLink>
            <NavLink
              href="/music"
              className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200"
              style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
            >
              Music &amp; Awards
            </NavLink>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
