import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Music,
  Disc3,
  Plus,
  Upload,
  Trash2,
  FlaskConical,
  CheckCircle2,
  Database,
  CreditCard,
  Loader2,
  ExternalLink,
  ListPlus,
  Lock,
  Save,
  Eye,
  EyeOff,
  ShoppingBag,
  Mail,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

function centsToDollarInput(cents: number | null | undefined): string {
  if (cents == null || cents <= 0) return "";
  return (cents / 100).toFixed(2);
}

function dollarInputToCents(val: string): number | null {
  const cleaned = val.replace(/[^0-9.]/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * 100);
}

function formatUsd(cents: number | null | undefined): string {
  if (cents == null || cents <= 0) return "Not Set";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function MusicStoreAdmin() {
  useEffect(() => {
    document.title = "Admin Music Store — Les LaMotte Imagineer";
    window.scrollTo(0, 0);
  }, []);

  const { user, loading: authLoading, refresh } = useAuth();
  const isAdmin = user?.role === "admin";

  const [loginEmail, setLoginEmail] = useState("les@leslamotte.com");
  const [loginPasscode, setLoginPasscode] = useState("");
  const adminLogin = trpc.auth.adminLogin.useMutation();

  const [activeTab, setActiveTab] = useState<"catalog" | "orders" | "stripe">("catalog");
  const [showNewAlbum, setShowNewAlbum] = useState(false);
  const [bulkAlbumId, setBulkAlbumId] = useState<number | null | "standalone">(null);
  const [bulkText, setBulkText] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // New album form state (price intentionally blank by default)
  const [newAlbum, setNewAlbum] = useState({
    title: "",
    subtitle: "",
    year: "2026",
    editionType: "original" as "original" | "redo" | "remastered" | "deluxe",
    badge: "",
    description: "",
    priceStr: "",
  });

  // Inline price edits: { "album-1": "9.99", "track-2": "0.99" }
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Quick single track add per album
  const [newTrackTitle, setNewTrackTitle] = useState<Record<string, string>>({});

  const catalogQuery = trpc.music.adminListCatalog.useQuery(undefined, { enabled: isAdmin });
  const ordersQuery = trpc.music.adminListOrders.useQuery(undefined, { enabled: isAdmin });

  const createAlbum = trpc.music.adminCreateAlbum.useMutation({
    onSuccess: () => {
      toast.success("Album created!");
      setShowNewAlbum(false);
      setNewAlbum({ title: "", subtitle: "", year: "2026", editionType: "original", badge: "", description: "", priceStr: "" });
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const updateAlbum = trpc.music.adminUpdateAlbum.useMutation({
    onSuccess: () => {
      toast.success("Album updated!");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const deleteAlbum = trpc.music.adminDeleteAlbum.useMutation({
    onSuccess: () => {
      toast.success("Album removed (tracks preserved as singles).");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const createTrack = trpc.music.adminCreateTrack.useMutation({
    onSuccess: () => {
      toast.success("Song added!");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const bulkCreateTracks = trpc.music.adminBulkCreateTracks.useMutation({
    onSuccess: (created) => {
      toast.success(`Added ${created.length} songs!`);
      setBulkAlbumId(null);
      setBulkText("");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const updateTrack = trpc.music.adminUpdateTrack.useMutation({
    onSuccess: () => {
      toast.success("Song updated!");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const deleteTrack = trpc.music.adminDeleteTrack.useMutation({
    onSuccess: () => {
      toast.success("Song removed.");
      catalogQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const createTestCheckout = trpc.music.adminCreateTestCheckout.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Opening Test Mode Checkout…");
      window.location.href = url;
    },
    onError: (e) => toast.error(e.message),
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminLogin.mutateAsync({ email: loginEmail, passcode: loginPasscode });
      sessionStorage.setItem("admin_unlocked", "true");
      await refresh();
      toast.success("Signed in as Admin!");
    } catch (err: any) {
      toast.error(err?.message || "Invalid credentials");
    }
  };

  const handleFileUpload = async (
    file: File,
    kind: "audio" | "preview" | "cover",
    targetId: number
  ) => {
    const key = `${kind}-${targetId}`;
    setUploadingId(key);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const res = await fetch("/api/music/upload", {
        method: "POST",
        body: form,
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");

      if (kind === "cover") {
        await updateAlbum.mutateAsync({
          id: targetId,
          coverImageUrl: json.url,
          coverImageKey: json.key,
        });
      } else if (kind === "audio") {
        await updateTrack.mutateAsync({
          id: targetId,
          audioFileKey: json.key,
          audioFileName: json.fileName,
          audioMimeType: json.mimeType,
        });
      } else if (kind === "preview") {
        await updateTrack.mutateAsync({
          id: targetId,
          previewFileKey: json.key,
          previewUrl: json.url,
        });
      }
      toast.success(
        kind === "audio"
          ? `Uploaded protected audio: ${json.fileName}`
          : kind === "preview"
          ? `Uploaded preview clip: ${json.fileName}`
          : "Album cover uploaded!"
      );
    } catch (err: any) {
      toast.error(err?.message || "File upload failed");
    } finally {
      setUploadingId(null);
    }
  };

  // ── Standalone Admin Login Screen ──────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <Loader2 size={36} className="animate-spin" style={{ color: "#d4a843" }} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-xl border p-8 space-y-5"
          style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}
        >
          <div className="text-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 border"
              style={{ borderColor: "rgba(212,168,67,0.4)", background: "rgba(212,168,67,0.1)" }}
            >
              <Lock size={20} style={{ color: "#d4a843" }} />
            </div>
            <h1 className="font-display text-3xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              MUSIC STORE ADMIN
            </h1>
            <p className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Sign in with Les or Al's admin email to manage albums, songs, and Stripe settings
            </p>
          </div>

          <div>
            <label className="block font-sans text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
              Admin Email
            </label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="les@leslamotte.com"
              className="w-full px-3 py-2.5 rounded border font-sans text-sm"
              style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
            />
          </div>

          <div>
            <label className="block font-sans text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
              Admin Passcode
            </label>
            <input
              type="password"
              required
              value={loginPasscode}
              onChange={(e) => setLoginPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full px-3 py-2.5 rounded border font-sans text-sm"
              style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
            />
          </div>

          <button
            type="submit"
            disabled={adminLogin.isPending}
            className="w-full py-3 rounded font-sans text-sm font-semibold uppercase tracking-wider"
            style={{ background: "#d4a843", color: "#161410" }}
          >
            {adminLogin.isPending ? "Signing In…" : "Unlock Admin Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  const catalog = catalogQuery.data;
  const albums = catalog?.albums ?? [];
  const singles = catalog?.standaloneSingles ?? [];
  const orders = ordersQuery.data ?? [];
  const stripeMode = catalog?.stripeMode ?? "demo";

  return (
    <div className="min-h-screen pt-28 pb-20 px-4" style={{ background: "var(--color-background)" }}>
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "#d4a843" }}>
              Admin Dashboard · {user?.email}
            </div>
            <h1 className="font-display text-4xl md:text-5xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              MUSIC STORE MANAGER
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Manage whole albums, redo editions, and 40+ individual songs — set prices whenever you're ready
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/music-store" className="btn-outline-gold px-4 py-2.5 text-xs">
              <ExternalLink size={13} /> View Live Storefront
            </Link>
            <button
              onClick={() => setShowNewAlbum(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded font-sans text-xs font-semibold uppercase tracking-wider"
              style={{ background: "#d4a843", color: "#161410" }}
            >
              <Plus size={14} /> New Album
            </button>
          </div>
        </div>

        {/* Status Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border p-4" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              <FlaskConical size={14} style={{ color: "#d4a843" }} /> Stripe Mode
            </div>
            <div className="font-display text-xl tracking-wider" style={{ color: stripeMode === "live" ? "#4ade80" : "#d4a843" }}>
              {stripeMode === "live" ? "LIVE MODE" : stripeMode === "test" ? "STRIPE TEST MODE" : "TEMP TEST SANDBOX"}
            </div>
            <div className="font-sans text-[11px] mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              {stripeMode === "demo" ? "Ready for sk_test_... key" : "Connected via STRIPE_SECRET_KEY"}
            </div>
          </div>

          <div className="rounded-xl border p-4" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              <Database size={14} style={{ color: "#d4a843" }} /> Database
            </div>
            <div className="font-display text-xl tracking-wider" style={{ color: catalog?.dbConnected ? "#4ade80" : "#facc15" }}>
              {catalog?.dbConnected ? "MYSQL READY" : "LOCAL FALLBACK"}
            </div>
            <div className="font-sans text-[11px] mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              Unlimited albums &amp; 40+ songs
            </div>
          </div>

          <div className="rounded-xl border p-4" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              <Disc3 size={14} style={{ color: "#d4a843" }} /> Albums
            </div>
            <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              {catalog?.stats.totalAlbums ?? 0}
            </div>
            <div className="font-sans text-[11px] mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              {catalog?.stats.pricedAlbums ?? 0} priced · supports Original &amp; Redo
            </div>
          </div>

          <div className="rounded-xl border p-4" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              <Music size={14} style={{ color: "#d4a843" }} /> Individual Songs
            </div>
            <div className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              {catalog?.stats.totalTracks ?? 0}
            </div>
            <div className="font-sans text-[11px] mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              {catalog?.stats.uploadedAudioTracks ?? 0} audio files uploaded · 40+ ready
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 border-b pb-3" style={{ borderColor: "var(--color-border)" }}>
          {(
            [
              { id: "catalog", label: "Albums & Songs", icon: Disc3 },
              { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag },
              { id: "stripe", label: "Stripe Setup (les@leslamotte.com)", icon: CreditCard },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-sans text-xs font-semibold uppercase tracking-wider transition-all"
                style={{
                  background: active ? "rgba(212,168,67,0.16)" : "transparent",
                  color: active ? "#d4a843" : "var(--color-muted-foreground)",
                  border: `1px solid ${active ? "rgba(212,168,67,0.4)" : "transparent"}`,
                }}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CATALOG (ALBUMS & INDIVIDUAL SONGS) */}
        {activeTab === "catalog" && (
          <div className="space-y-8">
            {/* New Album Form */}
            {showNewAlbum && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createAlbum.mutate({
                    title: newAlbum.title,
                    subtitle: newAlbum.subtitle || null,
                    year: newAlbum.year || "2026",
                    editionType: newAlbum.editionType,
                    badge: newAlbum.badge || null,
                    description: newAlbum.description || null,
                    priceInCents: dollarInputToCents(newAlbum.priceStr),
                  });
                }}
                className="rounded-xl border p-6 space-y-4"
                style={{ background: "#1e1b17", borderColor: "rgba(212,168,67,0.45)" }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl tracking-wider" style={{ color: "#d4a843" }}>
                    ADD NEW ALBUM (ORIGINAL OR REDO)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowNewAlbum(false)}
                    className="font-sans text-xs"
                    style={{ color: "var(--color-muted-foreground)" }}
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                      Album Title *
                    </label>
                    <input
                      required
                      value={newAlbum.title}
                      onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                      placeholder="e.g. Sunrise (2026 Redo Edition)"
                      className="w-full px-3 py-2 rounded border text-sm"
                      style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                      Edition Type
                    </label>
                    <select
                      value={newAlbum.editionType}
                      onChange={(e) => setNewAlbum({ ...newAlbum, editionType: e.target.value as any })}
                      className="w-full px-3 py-2 rounded border text-sm"
                      style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                    >
                      <option value="original">Original Album</option>
                      <option value="redo">Redo / Re-Recorded Edition</option>
                      <option value="remastered">Remastered Edition</option>
                      <option value="deluxe">Deluxe Edition</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                      Album Price USD (Leave Blank = Not Set Yet)
                    </label>
                    <input
                      value={newAlbum.priceStr}
                      onChange={(e) => setNewAlbum({ ...newAlbum, priceStr: e.target.value })}
                      placeholder="Leave blank for now"
                      className="w-full px-3 py-2 rounded border text-sm"
                      style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                      Year
                    </label>
                    <input
                      value={newAlbum.year}
                      onChange={(e) => setNewAlbum({ ...newAlbum, year: e.target.value })}
                      className="w-full px-3 py-2 rounded border text-sm"
                      style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                      Badge (optional)
                    </label>
                    <input
                      value={newAlbum.badge}
                      onChange={(e) => setNewAlbum({ ...newAlbum, badge: e.target.value })}
                      placeholder="e.g. New Release"
                      className="w-full px-3 py-2 rounded border text-sm"
                      style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-sans text-xs uppercase mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={newAlbum.description}
                    onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                    className="w-full px-3 py-2 rounded border text-sm"
                    style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={createAlbum.isPending}
                  className="px-5 py-2.5 rounded font-sans text-xs font-semibold uppercase tracking-wider"
                  style={{ background: "#d4a843", color: "#161410" }}
                >
                  {createAlbum.isPending ? "Creating…" : "Create Album"}
                </button>
              </form>
            )}

            {/* Albums List */}
            {albums.map((album) => {
              const albumDraftKey = `album-${album.id}`;
              const albumPriceVal =
                priceDrafts[albumDraftKey] !== undefined
                  ? priceDrafts[albumDraftKey]
                  : centsToDollarInput(album.priceInCents);

              return (
                <div
                  key={album.id}
                  className="rounded-xl border overflow-hidden"
                  style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}
                >
                  {/* Album Header */}
                  <div className="p-5 border-b flex flex-wrap items-start justify-between gap-4" style={{ borderColor: "var(--color-border)" }}>
                    <div className="flex items-start gap-4">
                      {album.coverImageUrl ? (
                        <img src={album.coverImageUrl} alt={album.title} className="w-16 h-16 rounded object-cover border" style={{ borderColor: "var(--color-border)" }} />
                      ) : (
                        <div className="w-16 h-16 rounded border flex items-center justify-center shrink-0" style={{ borderColor: "var(--color-border)", background: "#161410" }}>
                          <Disc3 size={24} style={{ color: "#d4a843" }} />
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                            {album.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono" style={{ background: "rgba(212,168,67,0.12)", color: "#d4a843" }}>
                            {album.editionType}
                          </span>
                          <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                            ({album.year}) · {album.tracks.length} songs
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs cursor-pointer" style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}>
                            <Upload size={11} />
                            {uploadingId === `cover-${album.id}` ? "Uploading…" : "Cover Art"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileUpload(f, "cover", album.id);
                              }}
                            />
                          </label>
                          <button
                            onClick={() => updateAlbum.mutate({ id: album.id, published: !album.published })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs"
                            style={{ borderColor: "var(--color-border)", color: album.published ? "#4ade80" : "var(--color-muted-foreground)" }}
                          >
                            {album.published ? <Eye size={11} /> : <EyeOff size={11} />}
                            {album.published ? "Visible" : "Hidden"}
                          </button>
                          {stripeMode !== "live" && (
                            <button
                              onClick={() =>
                                createTestCheckout.mutate({
                                  items: [{ type: "album", id: album.id }],
                                  origin: window.location.origin,
                                })
                              }
                              disabled={createTestCheckout.isPending}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs"
                              style={{ borderColor: "rgba(212,168,67,0.4)", color: "#d4a843" }}
                              title="Test buying this whole album in Test Mode (even before setting public prices)"
                            >
                              <FlaskConical size={11} /> Test Album Checkout
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm(`Delete album "${album.title}"? Its tracks will be kept as standalone singles.`)) {
                                deleteAlbum.mutate({ id: album.id });
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs"
                            style={{ borderColor: "var(--color-border)", color: "#ef4444" }}
                          >
                            <Trash2 size={11} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Album Price Editor (blank = not set yet) */}
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="font-sans text-[10px] uppercase tracking-wider mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                          Album Price (Blank = TBD)
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm" style={{ color: "#d4a843" }}>$</span>
                          <input
                            value={albumPriceVal}
                            onChange={(e) => setPriceDrafts((p) => ({ ...p, [albumDraftKey]: e.target.value }))}
                            placeholder="TBD"
                            className="w-24 px-2.5 py-1.5 rounded border font-mono text-sm"
                            style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                          />
                          <button
                            onClick={() =>
                              updateAlbum.mutate({
                                id: album.id,
                                priceInCents: dollarInputToCents(albumPriceVal),
                              })
                            }
                            className="px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1"
                            style={{ background: "rgba(212,168,67,0.16)", color: "#d4a843", border: "1px solid rgba(212,168,67,0.4)" }}
                          >
                            <Save size={12} /> Save
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tracks inside Album */}
                  <div className="p-5">
                    <div className="divide-y rounded-lg border mb-4" style={{ borderColor: "var(--color-border)" }}>
                      {album.tracks.map((track) => {
                        const trackDraftKey = `track-${track.id}`;
                        const trackPriceVal =
                          priceDrafts[trackDraftKey] !== undefined
                            ? priceDrafts[trackDraftKey]
                            : centsToDollarInput(track.priceInCents);

                        return (
                          <div
                            key={track.id}
                            className="p-3 flex flex-wrap items-center justify-between gap-3"
                            style={{ borderColor: "var(--color-border)" }}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-mono text-xs w-6 text-center" style={{ color: "#d4a843" }}>
                                {String(track.trackNumber).padStart(2, "0")}
                              </span>
                              <div className="min-w-0">
                                <div className="font-sans text-sm font-medium truncate" style={{ color: "var(--color-foreground)" }}>
                                  {track.title}
                                </div>
                                <div className="font-sans text-[11px] flex items-center gap-2" style={{ color: "var(--color-muted-foreground)" }}>
                                  <span>
                                    {track.hasAudioFile ? (
                                      <span style={{ color: "#4ade80" }}>✓ Master audio: {track.audioFileName || "Uploaded"}</span>
                                    ) : (
                                      "No master audio uploaded yet"
                                    )}
                                  </span>
                                  {track.previewUrl && <span style={{ color: "#d4a843" }}>· Preview ready</span>}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {/* Upload Protected Full Song */}
                              <label
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs cursor-pointer"
                                style={{
                                  borderColor: track.hasAudioFile ? "rgba(74,222,128,0.4)" : "var(--color-border)",
                                  color: track.hasAudioFile ? "#4ade80" : "var(--color-foreground)",
                                }}
                              >
                                <Upload size={11} />
                                {uploadingId === `audio-${track.id}`
                                  ? "Uploading…"
                                  : track.hasAudioFile
                                  ? "Replace MP3/WAV"
                                  : "Upload MP3/WAV"}
                                <input
                                  type="file"
                                  accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleFileUpload(f, "audio", track.id);
                                  }}
                                />
                              </label>

                              {/* Upload Public 30s Preview */}
                              <label
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs cursor-pointer"
                                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                              >
                                <Upload size={11} />
                                {uploadingId === `preview-${track.id}` ? "Uploading…" : "Preview Clip"}
                                <input
                                  type="file"
                                  accept="audio/*,.mp3,.wav,.m4a,.ogg"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleFileUpload(f, "preview", track.id);
                                  }}
                                />
                              </label>

                              {/* Individual Song Price (Blank = TBD) */}
                              <div className="flex items-center gap-1">
                                <span className="font-mono text-xs" style={{ color: "#d4a843" }}>$</span>
                                <input
                                  value={trackPriceVal}
                                  onChange={(e) => setPriceDrafts((p) => ({ ...p, [trackDraftKey]: e.target.value }))}
                                  placeholder="TBD"
                                  className="w-16 px-2 py-1 rounded border font-mono text-xs"
                                  style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                                />
                                <button
                                  onClick={() =>
                                    updateTrack.mutate({
                                      id: track.id,
                                      priceInCents: dollarInputToCents(trackPriceVal),
                                    })
                                  }
                                  className="px-2 py-1 rounded border text-xs"
                                  style={{ borderColor: "rgba(212,168,67,0.4)", color: "#d4a843" }}
                                  title="Save song price (leave blank for TBD)"
                                >
                                  <Save size={11} />
                                </button>
                              </div>

                              {stripeMode !== "live" && (
                                <button
                                  onClick={() =>
                                    createTestCheckout.mutate({
                                      items: [{ type: "track", id: track.id }],
                                      origin: window.location.origin,
                                    })
                                  }
                                  className="p-1.5 rounded border"
                                  style={{ borderColor: "rgba(212,168,67,0.35)", color: "#d4a843" }}
                                  title="Run Test Checkout for this single song"
                                >
                                  <FlaskConical size={12} />
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  if (confirm(`Delete song "${track.title}"?`)) {
                                    deleteTrack.mutate({ id: track.id });
                                  }
                                }}
                                className="p-1.5 rounded border"
                                style={{ borderColor: "var(--color-border)", color: "#ef4444" }}
                                title="Delete song"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Single Song or Bulk Add up to 40+ Songs */}
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={newTrackTitle[`album-${album.id}`] || ""}
                        onChange={(e) => setNewTrackTitle((p) => ({ ...p, [`album-${album.id}`]: e.target.value }))}
                        placeholder="Add a song title to this album…"
                        className="flex-1 min-w-52 px-3 py-2 rounded border text-sm"
                        style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                      />
                      <button
                        onClick={() => {
                          const title = (newTrackTitle[`album-${album.id}`] || "").trim();
                          if (!title) return;
                          createTrack.mutate({
                            albumId: album.id,
                            title,
                            trackNumber: album.tracks.length + 1,
                            priceInCents: null,
                          });
                          setNewTrackTitle((p) => ({ ...p, [`album-${album.id}`]: "" }));
                        }}
                        className="px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                        style={{ background: "rgba(212,168,67,0.16)", color: "#d4a843", border: "1px solid rgba(212,168,67,0.4)" }}
                      >
                        <Plus size={13} /> Add Song
                      </button>
                      <button
                        onClick={() => {
                          setBulkAlbumId(album.id);
                          setBulkText("");
                        }}
                        className="px-3.5 py-2 rounded border text-xs inline-flex items-center gap-1"
                        style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                      >
                        <ListPlus size={13} /> Bulk Add Songs
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Standalone Singles Section */}
            <div className="rounded-xl border p-5" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                    STANDALONE SINGLES ({singles.length})
                  </h3>
                  <p className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                    Individual songs not tied to an album (easily add up to 40+ songs)
                  </p>
                </div>
                <button
                  onClick={() => {
                    setBulkAlbumId("standalone");
                    setBulkText("");
                  }}
                  className="px-3.5 py-2 rounded border text-xs inline-flex items-center gap-1.5"
                  style={{ borderColor: "rgba(212,168,67,0.4)", color: "#d4a843" }}
                >
                  <ListPlus size={13} /> Bulk Add Singles (up to 40+)
                </button>
              </div>

              {singles.length > 0 && (
                <div className="divide-y rounded-lg border mb-4" style={{ borderColor: "var(--color-border)" }}>
                  {singles.map((track) => {
                    const trackDraftKey = `track-${track.id}`;
                    const trackPriceVal =
                      priceDrafts[trackDraftKey] !== undefined
                        ? priceDrafts[trackDraftKey]
                        : centsToDollarInput(track.priceInCents);
                    return (
                      <div key={track.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>
                            {track.title}
                          </div>
                          <div className="font-sans text-[11px]" style={{ color: track.hasAudioFile ? "#4ade80" : "var(--color-muted-foreground)" }}>
                            {track.hasAudioFile ? `✓ ${track.audioFileName}` : "No audio file uploaded yet"}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs cursor-pointer" style={{ borderColor: "var(--color-border)", color: "var(--color-foreground)" }}>
                            <Upload size={11} /> Upload MP3/WAV
                            <input
                              type="file"
                              accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileUpload(f, "audio", track.id);
                              }}
                            />
                          </label>
                          <span className="font-mono text-xs" style={{ color: "#d4a843" }}>$</span>
                          <input
                            value={trackPriceVal}
                            onChange={(e) => setPriceDrafts((p) => ({ ...p, [trackDraftKey]: e.target.value }))}
                            placeholder="TBD"
                            className="w-16 px-2 py-1 rounded border font-mono text-xs"
                            style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                          />
                          <button
                            onClick={() => updateTrack.mutate({ id: track.id, priceInCents: dollarInputToCents(trackPriceVal) })}
                            className="px-2 py-1 rounded border text-xs"
                            style={{ borderColor: "rgba(212,168,67,0.4)", color: "#d4a843" }}
                          >
                            <Save size={11} />
                          </button>
                          <button
                            onClick={() => deleteTrack.mutate({ id: track.id })}
                            className="p-1.5 rounded border"
                            style={{ borderColor: "var(--color-border)", color: "#ef4444" }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  value={newTrackTitle["standalone"] || ""}
                  onChange={(e) => setNewTrackTitle((p) => ({ ...p, standalone: e.target.value }))}
                  placeholder="Add a standalone single title…"
                  className="flex-1 px-3 py-2 rounded border text-sm"
                  style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
                <button
                  onClick={() => {
                    const title = (newTrackTitle["standalone"] || "").trim();
                    if (!title) return;
                    createTrack.mutate({ albumId: null, title, trackNumber: singles.length + 1, priceInCents: null });
                    setNewTrackTitle((p) => ({ ...p, standalone: "" }));
                  }}
                  className="px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider"
                  style={{ background: "rgba(212,168,67,0.16)", color: "#d4a843", border: "1px solid rgba(212,168,67,0.4)" }}
                >
                  + Add Single
                </button>
              </div>
            </div>

            {/* Bulk Add Modal */}
            {bulkAlbumId !== null && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
                <div className="w-full max-w-lg rounded-xl border p-6 space-y-4" style={{ background: "#1e1b17", borderColor: "rgba(212,168,67,0.45)" }}>
                  <h3 className="font-display text-2xl tracking-wider" style={{ color: "#d4a843" }}>
                    BULK ADD SONGS (ONE PER LINE)
                  </h3>
                  <p className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                    Paste up to 40+ song titles below (one per line). All prices stay blank (TBD) until Les sets them.
                  </p>
                  <textarea
                    rows={10}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={"Song Title 1\nSong Title 2\nSong Title 3"}
                    className="w-full px-3 py-2 rounded border font-sans text-sm"
                    style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setBulkAlbumId(null)}
                      className="px-4 py-2 rounded border text-xs"
                      style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                    >
                      Cancel
                    </button>
                    <button
                      disabled={bulkCreateTracks.isPending}
                      onClick={() => {
                        const titles = bulkText
                          .split(/\r?\n/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                        if (!titles.length) return;
                        const targetAlbum = typeof bulkAlbumId === "number" ? albums.find((a) => a.id === bulkAlbumId) : null;
                        bulkCreateTracks.mutate({
                          albumId: typeof bulkAlbumId === "number" ? bulkAlbumId : null,
                          titles,
                          startingTrackNumber: targetAlbum ? targetAlbum.tracks.length + 1 : singles.length + 1,
                          priceInCents: null,
                        });
                      }}
                      className="px-5 py-2 rounded text-xs font-semibold uppercase tracking-wider"
                      style={{ background: "#d4a843", color: "#161410" }}
                    >
                      {bulkCreateTracks.isPending ? "Adding…" : "Add All Songs"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDERS & DOWNLOADS */}
        {activeTab === "orders" && (
          <div className="rounded-xl border overflow-hidden" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="p-5 border-b" style={{ borderColor: "var(--color-border)" }}>
              <h2 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                MUSIC ORDERS (TEST &amp; LIVE)
              </h2>
            </div>
            {orders.length === 0 ? (
              <div className="p-10 text-center font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                No orders yet. Click <strong>Test Album Checkout</strong> on any album to test the full payment + download flow.
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
                {orders.map((ord) => (
                  <div key={ord.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs px-2 py-0.5 rounded uppercase" style={{ background: ord.stripeMode === "live" ? "rgba(74,222,128,0.15)" : "rgba(212,168,67,0.15)", color: ord.stripeMode === "live" ? "#4ade80" : "#d4a843" }}>
                          {ord.stripeMode}
                        </span>
                        <span className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>
                          {ord.customerName || "Pending Buyer"} ({ord.customerEmail || "No email"})
                        </span>
                      </div>
                      <div className="font-mono text-[11px] mt-1" style={{ color: "var(--color-muted-foreground)" }}>
                        {ord.sessionId} · Status: {ord.paymentStatus} · Downloads: {ord.downloadCount}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg" style={{ color: "#d4a843" }}>
                        {formatUsd(ord.amountTotal)}
                      </span>
                      {ord.paymentStatus === "paid" && (
                        <Link href={`/order-success?session_id=${encodeURIComponent(ord.sessionId)}`} className="btn-outline-gold px-3 py-1.5 text-xs">
                          Receipt &amp; Downloads
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: STRIPE SETUP FOR LES */}
        {activeTab === "stripe" && (
          <div className="rounded-xl border p-6 md:p-8 space-y-6" style={{ background: "#1e1b17", borderColor: "var(--color-border)" }}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl tracking-wider mb-1" style={{ color: "var(--color-foreground)" }}>
                  STRIPE ACCOUNT SETUP FOR LES LAMOTTE
                </h2>
                <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                  Configured for <strong style={{ color: "#d4a843" }}>les@leslamotte.com</strong> · Zero monthly fee ($0/mo)
                </p>
              </div>
              <a
                href="https://dashboard.stripe.com/register"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded font-sans text-xs font-semibold uppercase tracking-wider"
                style={{ background: "#d4a843", color: "#161410" }}
              >
                <Mail size={14} /> Open Stripe Sign-Up <ExternalLink size={13} />
              </a>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border" style={{ background: "#161410", borderColor: "var(--color-border)" }}>
                <div className="font-display text-lg tracking-wider mb-2" style={{ color: "#d4a843" }}>
                  1. SIGN UP WITH LES'S EMAIL
                </div>
                <p className="font-sans text-xs leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Create Les's free Stripe account at <code>dashboard.stripe.com/register</code> using{" "}
                  <strong style={{ color: "var(--color-foreground)" }}>les@leslamotte.com</strong> and link his bank account for direct deposits.
                </p>
              </div>

              <div className="p-4 rounded-lg border" style={{ background: "#161410", borderColor: "var(--color-border)" }}>
                <div className="font-display text-lg tracking-wider mb-2" style={{ color: "#d4a843" }}>
                  2. START IN TEST MODE
                </div>
                <p className="font-sans text-xs leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Toggle <strong>Test mode ON</strong> in Stripe → Developers → API keys → copy the Secret key (
                  <code>sk_test_...</code>) and paste it into Hostinger → Environment Variables as{" "}
                  <code>STRIPE_SECRET_KEY</code>.
                </p>
              </div>

              <div className="p-4 rounded-lg border" style={{ background: "#161410", borderColor: "var(--color-border)" }}>
                <div className="font-display text-lg tracking-wider mb-2" style={{ color: "#d4a843" }}>
                  3. SET PRICES &amp; GO LIVE
                </div>
                <p className="font-sans text-xs leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Whenever Les is ready, enter album &amp; song prices in the <strong>Albums &amp; Songs</strong> tab and swap{" "}
                  <code>STRIPE_SECRET_KEY</code> to <code>sk_live_...</code>. No code changes needed!
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg border flex items-center gap-3" style={{ background: "rgba(74,222,128,0.06)", borderColor: "rgba(74,222,128,0.25)" }}>
              <CheckCircle2 size={18} style={{ color: "#4ade80" }} className="shrink-0" />
              <div className="font-sans text-xs" style={{ color: "var(--color-foreground)" }}>
                <strong>Webhook Endpoint (optional — instant verification already built-in):</strong>{" "}
                <code>{typeof window !== "undefined" ? `${window.location.origin}/api/stripe/webhook` : "/api/stripe/webhook"}</code>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
