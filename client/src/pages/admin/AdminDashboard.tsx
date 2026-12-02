import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Disc3,
  Mail,
  MessageSquare,
  Film,
  BookOpen,
  Users,
  ImageIcon,
  Lock,
  Settings,
  Info,
  LogOut,
  ShieldCheck,
  Upload,
  ExternalLink,
  Loader2,
  LayoutDashboard,
  GitBranch,
  CheckCircle2,
  AlertCircle,
  Copy,
  Mic,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

const ADMIN_TOOLS = [
  {
    title: "Music Store & Audio Uploads",
    description:
      "Upload full MP3/WAV/M4A/FLAC master songs (up to 100 MB), 30-second previews, and album artwork. Add albums, redo editions, 40+ songs, set prices, and track paid orders.",
    href: "/admin/music-store",
    icon: Disc3,
    badge: "Sales & Uploads",
    featured: true,
  },
  {
    title: "Podcast & Radio Episodes",
    description:
      "Upload MP4 video & MP3 audio podcast episodes, launch Riverside.fm studio, play directly on /podcast & /radio, and publish to your Apple Podcasts & Spotify RSS feed.",
    href: "/admin/podcast",
    icon: Mic,
    badge: "Video + Audio RSS",
  },
  {
    title: "Contact Form Messages",
    description: "Read, search, and manage incoming messages submitted through the public Contact page.",
    href: "/admin/contact",
    icon: MessageSquare,
    badge: "Inbox",
  },
  {
    title: "Film & TV Inquiries",
    description: "Review adaptation inquiries, mark priority leads, and keep internal notes.",
    href: "/admin/film-inquiries",
    icon: Film,
    badge: "Inquiries",
  },
  {
    title: "Newsletter Subscribers",
    description: "View Imagineer mailing list signups, export contacts, and manage active status.",
    href: "/admin/subscribers",
    icon: Mail,
    badge: "Audience",
  },
  {
    title: "Blog & Articles",
    description: "Write, edit, publish, or unpublish articles on the Les LaMotte blog.",
    href: "/admin/blog",
    icon: BookOpen,
    badge: "Content",
  },
  {
    title: "Contact Tracker CRM",
    description: "Track outreach contacts, follow-up dates, priorities, and conversation notes.",
    href: "/admin/contact-tracker",
    icon: Users,
    badge: "CRM",
  },
  {
    title: "Media Kit Assets",
    description: "Upload headshots, logos, bios, and press releases for event planners and media.",
    href: "/admin/media-kit",
    icon: ImageIcon,
    badge: "Press",
  },
  {
    title: "Private Contacts",
    description: "Manage Les's private contact roster and export CSV backups.",
    href: "/admin/private-contacts",
    icon: Lock,
    badge: "Private",
  },
  {
    title: "Navigation Settings",
    description: "Show or hide individual pages in the top navigation bar and footer.",
    href: "/admin/nav-settings",
    icon: Settings,
    badge: "Site Config",
  },
  {
    title: "Forms & Email Guide",
    description: "Quick reference for every public form, email notification template, and workflow.",
    href: "/admin/forms-guide",
    icon: Info,
    badge: "Reference",
  },
];

export default function AdminDashboard() {
  useEffect(() => {
    document.title = "Admin Control Center — Les LaMotte Imagineer";
    window.scrollTo(0, 0);
  }, []);

  const { user, loading: authLoading, refresh } = useAuth();
  const isAdmin = user?.role === "admin";

  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const adminLogin = trpc.auth.adminLogin.useMutation();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: async () => {
      sessionStorage.removeItem("admin_unlocked");
      await refresh();
      toast.success("Signed out of Admin.");
    },
  });

  const catalogQuery = trpc.music.adminListCatalog.useQuery(undefined, { enabled: isAdmin });
  const contactStats = trpc.contact.adminStats.useQuery(undefined, { enabled: isAdmin });
  const subscriberStats = trpc.newsletter.adminStats.useQuery(undefined, { enabled: isAdmin });

  const [decapStatus, setDecapStatus] = useState<{
    configured: boolean;
    repo: string;
    branch: string;
    cmsUrl: string;
    callbackUrl: string;
  } | null>(null);
  const [showDecapSetup, setShowDecapSetup] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    fetch("/api/decap/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDecapStatus(data);
      })
      .catch(() => {});
  }, [isAdmin]);

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    toast.success(`Copied ${label}`);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = passcode.trim();
    if (!cleanEmail || !cleanPass) {
      toast.error("Please enter both your admin email and passcode.");
      return;
    }
    try {
      await adminLogin.mutateAsync({ email: cleanEmail, passcode: cleanPass });
      sessionStorage.setItem("admin_unlocked", "true");
      setPasscode("");
      await refresh();
      toast.success("Welcome to the Admin Control Center!");
    } catch (err: any) {
      toast.error(err?.message || "Invalid admin credentials.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20" style={{ background: "var(--color-background)" }}>
        <Loader2 size={32} className="animate-spin" style={{ color: "var(--color-gold)" }} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-16" style={{ background: "var(--color-background)" }}>
        <div
          className="w-full max-w-md rounded-xl border p-8"
          style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}
        >
          <div className="text-center mb-6">
            <div
              className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center border"
              style={{ borderColor: "rgba(212,168,67,0.4)", background: "rgba(212,168,67,0.1)" }}
            >
              <ShieldCheck size={26} style={{ color: "var(--color-gold)" }} />
            </div>
            <h1 className="font-display text-3xl tracking-wider mb-1" style={{ color: "var(--color-foreground)" }}>
              ADMIN CONTROL CENTER
            </h1>
            <p className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
              Sign in to manage music uploads, prices, messages, blog posts, and site settings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-sans text-xs uppercase tracking-widest mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="les@leslamotte.com"
                className="w-full px-4 py-2.5 rounded border font-sans text-sm"
                style={{
                  background: "var(--color-input)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-foreground)",
                  outline: "none",
                }}
              />
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-widest mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Admin Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full px-4 py-2.5 rounded border font-sans text-sm"
                style={{
                  background: "var(--color-input)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-foreground)",
                  outline: "none",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={adminLogin.isPending}
              className="btn-outline-gold w-full justify-center py-3 disabled:opacity-60"
            >
              {adminLogin.isPending ? <Loader2 size={15} className="animate-spin" /> : <Lock size={15} />}
              {adminLogin.isPending ? "Signing In…" : "Sign In to Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const stats = catalogQuery.data?.stats;
  const stripeMode = catalogQuery.data?.stripeMode ?? "demo";

  return (
    <div className="min-h-screen pt-28 pb-20" style={{ background: "var(--color-background)" }}>
      <div className="container max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-8 mb-8 border-b" style={{ borderColor: "var(--color-border)" }}>
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest mb-2" style={{ color: "var(--color-gold)" }}>
              <LayoutDashboard size={13} /> Site Administration
            </div>
            <h1 className="font-display text-4xl md:text-5xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              ADMIN CONTROL CENTER
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Signed in as <span style={{ color: "var(--color-foreground)" }}>{user?.email || user?.name}</span> — manage every part of leslamotte.com from one place.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/music-store"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs transition-colors"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
            >
              <ExternalLink size={13} /> View Live Store
            </Link>
            <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs transition-colors"
              style={{ borderColor: "rgba(239,68,68,0.4)", color: "#f87171" }}
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </div>

        {/* Live Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="rounded-lg border p-5" style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}>
            <div className="font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              Music Catalog
            </div>
            <div className="font-display text-3xl tracking-wider" style={{ color: "var(--color-gold)" }}>
              {stats ? `${stats.totalAlbums} / ${stats.totalTracks}` : "—"}
            </div>
            <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Albums / Songs ({stats?.uploadedAudioTracks ?? 0} audio files uploaded)
            </div>
          </div>

          <div className="rounded-lg border p-5" style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}>
            <div className="font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              Stripe Payments
            </div>
            <div
              className="font-display text-3xl tracking-wider"
              style={{ color: stripeMode === "live" ? "#4ade80" : "#d4a843" }}
            >
              {stripeMode === "live" ? "LIVE" : "SETUP NEEDED"}
            </div>
            <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              {stripeMode === "live" ? "Ready for real customer orders" : "Add sk_live_... in Hostinger env vars"}
            </div>
          </div>

          <div className="rounded-lg border p-5" style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}>
            <div className="font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              Contact Messages
            </div>
            <div className="font-display text-3xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              {contactStats.data?.total ?? "—"}
            </div>
            <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              {contactStats.data ? `${contactStats.data.thisWeek} this week` : "Saved in MySQL"}
            </div>
          </div>

          <div className="rounded-lg border p-5" style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}>
            <div className="font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
              Subscribers
            </div>
            <div className="font-display text-3xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              {subscriberStats.data?.active ?? "—"}
            </div>
            <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Active mailing list members
            </div>
          </div>
        </div>

        {/* Decap CMS GitHub Connection Panel */}
        <div
          className="rounded-xl border p-6 mb-8"
          style={{
            background: "linear-gradient(135deg, rgba(212,168,67,0.08), rgba(22,20,16,0.96))",
            borderColor: decapStatus?.configured ? "rgba(74,222,128,0.4)" : "rgba(212,168,67,0.4)",
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className="w-11 h-11 rounded-lg flex items-center justify-center border shrink-0 mt-0.5"
                style={{ borderColor: "rgba(212,168,67,0.35)", background: "rgba(212,168,67,0.1)" }}
              >
                <GitBranch size={21} style={{ color: "var(--color-gold)" }} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <h2 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                    DECAP CMS — GITHUB CONNECTION
                  </h2>
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-sans text-[11px] uppercase tracking-wider"
                    style={{
                      background: decapStatus?.configured ? "rgba(74,222,128,0.14)" : "rgba(212,168,67,0.15)",
                      color: decapStatus?.configured ? "#4ade80" : "var(--color-gold)",
                    }}
                  >
                    {decapStatus?.configured ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                    {decapStatus?.configured ? "GitHub OAuth Connected" : "Finish GitHub OAuth Setup"}
                  </span>
                </div>
                <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Connected to GitHub repository{" "}
                  <a
                    href={`https://github.com/${decapStatus?.repo ?? "Leseagle/leslamotte-imagineer"}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                    style={{ color: "var(--color-gold)" }}
                  >
                    {decapStatus?.repo ?? "Leseagle/leslamotte-imagineer"}
                  </a>{" "}
                  (<code className="text-xs">{decapStatus?.branch ?? "main"}</code> branch, full Owner Read/Write access). Edit site profile, blog markdown, books, and music notes straight into GitHub.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="/decap/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold py-2.5 px-5 text-xs"
              >
                <ExternalLink size={14} />
                Open Decap CMS
              </a>
              <button
                type="button"
                onClick={() => setShowDecapSetup((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border font-sans text-xs transition-colors"
                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
              >
                {showDecapSetup ? "Hide Setup Steps" : "GitHub Connection Setup"}
              </button>
            </div>
          </div>

          {showDecapSetup && (
            <div
              className="mt-5 pt-5 border-t space-y-3 font-sans text-xs"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
            >
              <div className="font-semibold uppercase tracking-wider" style={{ color: "var(--color-foreground)" }}>
                1-Minute GitHub OAuth Connection (Run once as Leseagle)
              </div>
              <ol className="list-decimal list-inside space-y-1.5">
                <li>
                  Signed into GitHub as <strong style={{ color: "var(--color-foreground)" }}>Leseagle</strong>, open{" "}
                  <a
                    href="https://github.com/settings/applications/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                    style={{ color: "var(--color-gold)" }}
                  >
                    github.com/settings/applications/new
                  </a>
                  .
                </li>
                <li>
                  Application name: <strong style={{ color: "var(--color-foreground)" }}>Les LaMotte Decap CMS</strong> &nbsp;|&nbsp; Homepage URL:{" "}
                  <button
                    type="button"
                    onClick={() => copyText("https://leslamotte.com", "Homepage URL")}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                  >
                    https://leslamotte.com <Copy size={11} />
                  </button>
                </li>
                <li>
                  Authorization callback URL:{" "}
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        decapStatus?.callbackUrl ?? "https://leslamotte.com/api/decap/callback",
                        "Callback URL"
                      )
                    }
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                  >
                    {decapStatus?.callbackUrl ?? "https://leslamotte.com/api/decap/callback"} <Copy size={11} />
                  </button>
                </li>
                <li>
                  Click <strong style={{ color: "var(--color-foreground)" }}>Register application</strong>, copy the{" "}
                  <strong style={{ color: "var(--color-foreground)" }}>Client ID</strong> and generate a{" "}
                  <strong style={{ color: "var(--color-foreground)" }}>Client Secret</strong>, then save them in Hostinger Environment Variables as{" "}
                  <code style={{ color: "var(--color-gold)" }}>DECAP_GITHUB_CLIENT_ID</code> and{" "}
                  <code style={{ color: "var(--color-gold)" }}>DECAP_GITHUB_CLIENT_SECRET</code>.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* All Admin Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ADMIN_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={`group rounded-xl border p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                  tool.featured ? "md:col-span-2 lg:col-span-3" : ""
                }`}
                style={{
                  background: tool.featured
                    ? "linear-gradient(135deg, rgba(212,168,67,0.12), rgba(22,20,16,0.95))"
                    : "var(--color-card)",
                  borderColor: tool.featured ? "rgba(212,168,67,0.45)" : "var(--color-border)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center border"
                      style={{ borderColor: "rgba(212,168,67,0.3)", background: "rgba(212,168,67,0.1)" }}
                    >
                      <Icon size={20} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <span
                      className="px-2.5 py-0.5 rounded-full font-sans text-[11px] uppercase tracking-wider"
                      style={{ background: "rgba(212,168,67,0.12)", color: "var(--color-gold)" }}
                    >
                      {tool.badge}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
                    {tool.title}
                  </h2>
                  <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                    {tool.description}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-gold)" }}>
                  {tool.featured ? <Upload size={13} /> : null}
                  {tool.featured ? "Open Music Store & Upload Files →" : "Open Tool →"}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
