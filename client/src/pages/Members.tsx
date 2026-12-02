import { useEffect } from "react";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";
import {
  Lock,
  Star,
  BookOpen,
  Music,
  Zap,
  FileText,
  Video,
  Download,
  Users,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  Crown,
  Heart,
  Calendar,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { getLoginUrl, hasOAuthPortal } from "@/const";

// ── Member Perks ───────────────────────────────────────────────────────────
const PERKS = [
  {
    icon: BookOpen,
    title: "Exclusive Book Chapters",
    desc: "Access unpublished chapters, early drafts, and behind-the-scenes notes from Les's writing process.",
  },
  {
    icon: Music,
    title: "Unreleased Music & Demos",
    desc: "Hear early recordings, acoustic demos, and alternate versions of songs from the Sonrise album.",
  },
  {
    icon: Video,
    title: "Video Masterclasses",
    desc: "In-depth video sessions on Imagineering, songwriting, entrepreneurship, and solar energy.",
  },
  {
    icon: FileText,
    title: "Downloadable Resources",
    desc: "Worksheets, templates, chord charts, and study guides from Les's books and workshops.",
  },
  {
    icon: Zap,
    title: "SolarTrek Build Guides",
    desc: "Step-by-step PDF guides for building solar chargers and off-grid systems — members get the full library.",
  },
  {
    icon: MessageSquare,
    title: "Community Access",
    desc: "Connect with fellow Imagineers, share your journey, and get feedback from Les and the community.",
  },
];

// ── Downloadable Resources ─────────────────────────────────────────────────
const RESOURCES = [
  {
    icon: FileText,
    title: "Imagineer Workbook",
    desc: "The companion workbook to 'Imagineer Your Future' — exercises, prompts, and passion-discovery frameworks.",
    type: "PDF Workbook",
    category: "Motivation",
  },
  {
    icon: Music,
    title: "Sonrise Chord Charts",
    desc: "Complete chord charts for all 9 original songs from the Sonrise A New Tomorrow album.",
    type: "PDF Chord Charts",
    category: "Music",
  },
  {
    icon: Zap,
    title: "SolarTrek Quick-Start Guide",
    desc: "A condensed 12-page guide to getting your first solar charger built in a single afternoon.",
    type: "PDF Guide",
    category: "SolarTrek",
  },
  {
    icon: FileText,
    title: "Creative Writing Prompts",
    desc: "50 writing prompts from Les's Creative Writing & Songwriting 101 — unlock your creative voice.",
    type: "PDF Prompts",
    category: "Writing",
  },
  {
    icon: Zap,
    title: "Off-Grid System Sizing Calculator",
    desc: "A spreadsheet tool for calculating the right solar panel and battery configuration for your needs.",
    type: "Spreadsheet",
    category: "SolarTrek",
  },
  {
    icon: Heart,
    title: "The Imagineer Manifesto",
    desc: "Les's personal manifesto — a one-page declaration of the Imagineer philosophy and life principles.",
    type: "PDF",
    category: "Motivation",
  },
];

// ── Video Content ──────────────────────────────────────────────────────────
const VIDEOS = [
  {
    title: "Imagineering Your Future: The Full Keynote",
    duration: "52 min",
    desc: "Les's complete signature keynote, recorded live at a leadership conference.",
    category: "Keynote",
  },
  {
    title: "Songwriting From the Heart",
    duration: "38 min",
    desc: "A masterclass on writing songs that connect — melody, lyrics, and authentic storytelling.",
    category: "Music",
  },
  {
    title: "Building Your First Solar Charger",
    duration: "45 min",
    desc: "A complete walkthrough of the SolarTrek kit build, from components to finished device.",
    category: "SolarTrek",
  },
  {
    title: "The $14 Story: Full Interview",
    duration: "28 min",
    desc: "An extended interview where Les tells the full story of Xtra Lite Displays — uncut.",
    category: "Entrepreneurship",
  },
];

// ── Community Posts ────────────────────────────────────────────────────────
const COMMUNITY_POSTS = [
  {
    author: "Sarah M.",
    time: "2 days ago",
    content:
      "Just finished the Imagineer Workbook for the second time. The passion-discovery exercises hit differently when you revisit them a year later. Highly recommend.",
    likes: 14,
  },
  {
    author: "David K.",
    time: "5 days ago",
    content:
      "Built my first SolarTrek charger last weekend following the quick-start guide. Worked perfectly on the first try. The instructions are crystal clear.",
    likes: 22,
  },
  {
    author: "Maria L.",
    time: "1 week ago",
    content:
      "The Sonrise chord charts are exactly what I needed. Playing 'A New Tomorrow' at our church this Sunday. Thank you Les!",
    likes: 31,
  },
];

// ── Upcoming Events ────────────────────────────────────────────────────────
const UPCOMING_EVENTS = [
  {
    date: "Apr 12, 2026",
    title: "Members-Only Q&A with Les",
    desc: "Live virtual session — bring your questions about Imagineering, music, or entrepreneurship.",
    type: "Virtual",
  },
  {
    date: "May 3, 2026",
    title: "SolarTrek Build Workshop",
    desc: "Hands-on workshop in Dallas, TX. Limited to 20 participants. Members get first access.",
    type: "In Person",
  },
];

// ── Login Gate ─────────────────────────────────────────────────────────────
function LoginGate() {
  const oauthEnabled = hasOAuthPortal();

  const scrollToNewsletter = () => {
    const footer = document.querySelector("footer");
    if (footer) {
      footer.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      {/* Hero */}
      <section
        className="relative py-24 text-center overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,168,67,0.07) 0%, transparent 70%), #121110",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{
              background: "rgba(212,168,67,0.1)",
              border: "2px solid rgba(212,168,67,0.4)",
            }}
          >
            <Crown size={36} style={{ color: "var(--color-gold)" }} />
          </div>
          <span className="gold-badge mb-4 inline-block">
            <Lock size={12} className="inline mr-1" /> Members Only
          </span>
          <h1
            className="font-display mb-4"
            style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", color: "var(--color-foreground)" }}
          >
            IMAGINEER{" "}
            <span style={{ color: "var(--color-gold)" }}>MEMBERS</span>
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p
            className="font-serif italic text-lg mb-8 max-w-lg mx-auto"
            style={{ color: "var(--color-gold-dim)" }}
          >
            "The inner circle of Imagineers — exclusive content, resources, and
            community for those committed to building the life they were
            designed to live."
          </p>
          {oauthEnabled ? (
            <>
              <a href={getLoginUrl()} className="btn-outline-gold inline-flex">
                Sign In to Access <ArrowRight size={18} />
              </a>
              <p className="font-sans text-xs mt-4" style={{ color: "var(--color-muted-foreground)" }}>
                New here?{" "}
                <a
                  href={getLoginUrl()}
                  className="transition-colors"
                  style={{ color: "var(--color-gold-dim)" }}
                >
                  Create a free account
                </a>{" "}
                to join the Imagineer community.
              </p>
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-3 justify-center">
                <button onClick={scrollToNewsletter} className="btn-outline-gold inline-flex">
                  Join the Imagineer Community <ArrowRight size={18} />
                </button>
                <NavLink href="/contact" className="btn-outline-gold inline-flex">
                  Request Member Access
                </NavLink>
              </div>
              <p className="font-sans text-xs mt-4" style={{ color: "var(--color-muted-foreground)" }}>
                Subscribe to the newsletter below or{" "}
                <NavLink
                  href="/contact"
                  className="underline transition-colors"
                  style={{ color: "var(--color-gold-dim)" }}
                >
                  contact Les
                </NavLink>{" "}
                for member access updates.
              </p>
            </>
          )}
        </div>
      </section>

      {/* What You Get */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <span className="gold-badge mb-4 inline-block">
              <Star size={12} className="inline mr-1" /> Member Benefits
            </span>
            <h2
              className="font-display"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}
            >
              WHAT YOU GET AS A{" "}
              <span style={{ color: "var(--color-gold)" }}>MEMBER</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {PERKS.map((perk) => (
              <div key={perk.title} className="dark-card p-6">
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(212,168,67,0.1)",
                      border: "1px solid rgba(212,168,67,0.3)",
                    }}
                  >
                    <perk.icon size={18} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <div>
                    <h3 className="font-display text-base mb-1" style={{ color: "var(--color-foreground)" }}>
                      {perk.title}
                    </h3>
                    <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                      {perk.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            {oauthEnabled ? (
              <a href={getLoginUrl()} className="btn-outline-gold inline-flex">
                Join the Imagineer Community <ArrowRight size={18} />
              </a>
            ) : (
              <button onClick={scrollToNewsletter} className="btn-outline-gold inline-flex">
                Join the Imagineer Community <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Member Dashboard ───────────────────────────────────────────────────────
function MemberDashboard({ userName }: { userName: string }) {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }); },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      {/* Welcome Banner */}
      <section
        className="py-12 border-b"
        style={{
          background: "linear-gradient(135deg, #161410 0%, #121110 100%)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="container">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Crown size={20} style={{ color: "var(--color-gold)" }} />
                <span className="gold-badge" style={{ fontSize: "0.65rem" }}>Imagineer Member</span>
              </div>
              <h1
                className="font-display"
                style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)", color: "var(--color-foreground)" }}
              >
                WELCOME BACK,{" "}
                <span style={{ color: "var(--color-gold)" }}>
                  {userName.toUpperCase().split(" ")[0]}
                </span>
              </h1>
              <p className="font-sans text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
                Your exclusive Imagineer resources are ready.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle size={16} style={{ color: "var(--color-gold)" }} />
              <span className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                Full member access active
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-12 space-y-16">

        {/* Upcoming Events */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <Calendar size={20} style={{ color: "var(--color-gold)" }} />
            <h2 className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>
              UPCOMING <span style={{ color: "var(--color-gold)" }}>EVENTS</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UPCOMING_EVENTS.map((ev, i) => (
              <div
                key={ev.title}
                className={`dark-card p-6 reveal delay-${(i + 1) * 100}`}
                style={{ borderLeft: "3px solid var(--color-gold)" }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-display text-base" style={{ color: "var(--color-foreground)" }}>
                    {ev.title}
                  </h3>
                  <span className="gold-badge shrink-0" style={{ fontSize: "0.6rem" }}>{ev.type}</span>
                </div>
                <p className="font-sans text-xs mb-3" style={{ color: "var(--color-gold-dim)" }}>
                  <Calendar size={10} className="inline mr-1" />{ev.date}
                </p>
                <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  {ev.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Downloads */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <Download size={20} style={{ color: "var(--color-gold)" }} />
            <h2 className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>
              DOWNLOADABLE <span style={{ color: "var(--color-gold)" }}>RESOURCES</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {RESOURCES.map((res, i) => (
              <div key={res.title} className={`dark-card p-5 reveal delay-${Math.min((i % 3 + 1) * 100, 300)}`}>
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(212,168,67,0.1)",
                      border: "1px solid rgba(212,168,67,0.25)",
                    }}
                  >
                    <res.icon size={16} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-sm leading-tight" style={{ color: "var(--color-foreground)" }}>
                      {res.title}
                    </h3>
                    <span className="font-sans text-xs" style={{ color: "var(--color-gold-dim)" }}>
                      {res.type}
                    </span>
                  </div>
                </div>
                <p className="font-sans text-xs leading-relaxed mb-4" style={{ color: "var(--color-muted-foreground)" }}>
                  {res.desc}
                </p>
                <button
                  className="btn-outline-gold w-full py-2 px-4 text-xs"
                   onClick={() => {
                     toast.info(`${res.title} — This resource will be available once Les uploads the files to the Members area.`);
                   }}
                >
                  <Download size={12} /> Download {res.type}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Video Library */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <Video size={20} style={{ color: "var(--color-gold)" }} />
            <h2 className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>
              VIDEO <span style={{ color: "var(--color-gold)" }}>LIBRARY</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VIDEOS.map((video, i) => (
              <div key={video.title} className={`dark-card overflow-hidden reveal delay-${(i % 2 + 1) * 100}`}>
                {/* Thumbnail */}
                <div
                  className="relative h-40 flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #1a1816 0%, #201e1a 100%)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{
                      background: "rgba(212,168,67,0.15)",
                      border: "2px solid rgba(212,168,67,0.5)",
                    }}
                  >
                    <Video size={24} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <span
                    className="absolute top-3 right-3 font-sans text-xs px-2 py-1 rounded"
                    style={{
                      background: "rgba(14,13,11,0.8)",
                      color: "var(--color-muted-foreground)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    {video.duration}
                  </span>
                  <span className="absolute top-3 left-3 gold-badge" style={{ fontSize: "0.6rem" }}>
                    {video.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-base mb-2" style={{ color: "var(--color-foreground)" }}>
                    {video.title}
                  </h3>
                  <p className="font-sans text-xs leading-relaxed mb-4" style={{ color: "var(--color-muted-foreground)" }}>
                    {video.desc}
                  </p>
                  <button
                    className="flex items-center gap-2 font-sans text-xs font-semibold transition-colors"
                    style={{ color: "var(--color-gold)" }}
                    onClick={() => {
                       toast.info(`${video.title} — This video will be available once Les uploads content to the Members area.`);
                     }}
                  >
                    <Video size={12} /> Watch Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Community */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <Users size={20} style={{ color: "var(--color-gold)" }} />
            <h2 className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>
              IMAGINEER <span style={{ color: "var(--color-gold)" }}>COMMUNITY</span>
            </h2>
          </div>
          <div className="space-y-4">
            {COMMUNITY_POSTS.map((post, i) => (
              <div key={i} className={`dark-card p-6 reveal delay-${(i + 1) * 100}`}>
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-display text-sm"
                    style={{
                      background: "rgba(212,168,67,0.15)",
                      border: "1px solid rgba(212,168,67,0.3)",
                      color: "var(--color-gold)",
                    }}
                  >
                    {post.author.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
                        {post.author}
                      </span>
                      <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                        · {post.time}
                      </span>
                    </div>
                    <p className="font-sans text-sm leading-relaxed mb-3" style={{ color: "var(--color-muted-foreground)" }}>
                      {post.content}
                    </p>
                    <button
                      className="flex items-center gap-1 font-sans text-xs transition-colors"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      <Star size={12} /> {post.likes} likes
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div
            className="mt-6 p-6 rounded-lg border text-center"
            style={{ borderColor: "var(--color-border)", background: "#141210" }}
          >
            <MessageSquare size={24} className="mx-auto mb-3" style={{ color: "var(--color-gold-dim)" }} />
            <p className="font-sans text-sm mb-3" style={{ color: "var(--color-muted-foreground)" }}>
              Community discussion features are coming soon. Share your Imagineer journey with fellow members.
            </p>
            <NavLink href="/contact" className="btn-outline-gold text-xs py-2 px-4 inline-flex">
              Contact Les Directly
            </NavLink>
          </div>
        </section>

        {/* Quick Links */}
        <section className="reveal">
          <div
            className="rounded-xl p-8"
            style={{
              background: "linear-gradient(135deg, #161410 0%, #121110 100%)",
              border: "1px solid var(--color-border)",
            }}
          >
            <h2 className="font-display text-xl mb-6" style={{ color: "var(--color-foreground)" }}>
              QUICK <span style={{ color: "var(--color-gold)" }}>LINKS</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Books", href: "/books", icon: BookOpen },
                { label: "Music", href: "/music", icon: Music },
                { label: "SolarTrek", href: "/solartrek", icon: Zap },
                { label: "Book Les", href: "/speaking", icon: Users },
              ].map(({ label, href, icon: Icon }) => (
                <NavLink
                  key={href}
                  href={href}
                  className="flex flex-col items-center gap-2 p-4 rounded-lg transition-all"
                  style={{
                    background: "rgba(212,168,67,0.05)",
                    border: "1px solid rgba(212,168,67,0.15)",
                    color: "var(--color-muted-foreground)",
                  }}
                >
                  <Icon size={20} style={{ color: "var(--color-gold)" }} />
                  <span className="font-sans text-xs font-medium">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Members() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <div className="font-display text-2xl" style={{ color: "var(--color-gold)" }}>Loading…</div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <LoginGate />;
  }

  return <MemberDashboard userName={user.name ?? "Member"} />;
}
