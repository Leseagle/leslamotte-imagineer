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
