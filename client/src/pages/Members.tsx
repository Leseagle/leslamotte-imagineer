import { useEffect } from "react";
import { Lock, Star, BookOpen, Music, Zap, ArrowRight } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const MEMBER_PERKS = [
  { icon: BookOpen, title: "Exclusive Content", desc: "Early access to new chapters, behind-the-scenes writing notes, and bonus material." },
  { icon: Music, title: "Unreleased Music", desc: "Listen to demos, acoustic sessions, and unreleased tracks before anyone else." },
  { icon: Zap, title: "SolarTrek Resources", desc: "Downloadable plans, schematics, and member-only workshop recordings." },
  { icon: Star, title: "Community Access", desc: "Connect with fellow Imagineers in the private members community." },
];

export default function Members() {
  const { user, isAuthenticated, loading } = useAuth();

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
      {/* Header */}
      <section
        className="py-20 text-center relative overflow-hidden"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.05) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Exclusive Access</span>
          <h1 className="font-display mb-4" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}>MEMBERS</h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p className="font-sans text-base" style={{ color: "var(--color-muted-foreground)" }}>
            Exclusive content, resources, and community for Les LaMotte's inner circle.
          </p>
        </div>
      </section>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <div className="font-display text-2xl" style={{ color: "var(--color-gold)" }}>Loading…</div>
        </div>
      ) : isAuthenticated ? (
        /* ── Authenticated Member Area ── */
        <section className="py-20">
          <div className="container max-w-3xl">
            <div className="reveal text-center mb-12">
              <div className="gold-badge mb-4 inline-block">Welcome Back</div>
              <h2 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}>
                WELCOME, {(user?.name ?? "IMAGINEER").toUpperCase()}
              </h2>
              <p className="font-sans text-sm mt-3" style={{ color: "var(--color-muted-foreground)" }}>
                You have full access to the members area.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {MEMBER_PERKS.map((perk, i) => {
                const Icon = perk.icon;
                return (
                  <div key={perk.title} className={`dark-card reveal delay-${(i + 1) * 100} p-6`}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center mb-4" style={{ background: "oklch(0.82 0.1 75 / 0.1)", border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}>
                      <Icon size={20} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <h3 className="font-display text-lg mb-2" style={{ color: "var(--color-foreground)" }}>{perk.title}</h3>
                    <p className="font-sans text-sm leading-relaxed mb-4" style={{ color: "var(--color-muted-foreground)" }}>{perk.desc}</p>
                    <span className="inline-flex items-center gap-1 font-sans text-sm" style={{ color: "var(--color-gold-dim)" }}>
                      Coming Soon <ArrowRight size={14} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* ── Login Gate ── */
        <section className="py-20">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Perks */}
              <div className="reveal-left space-y-6">
                <span className="gold-badge">Member Benefits</span>
                <h2 className="font-display" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--color-foreground)" }}>
                  JOIN THE IMAGINEER COMMUNITY
                </h2>
                <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Sign in to access exclusive content, unreleased music, SolarTrek resources, and the private Imagineer community.
                </p>
                <div className="space-y-3">
                  {MEMBER_PERKS.map((perk) => {
                    const Icon = perk.icon;
                    return (
                      <div key={perk.title} className="flex items-start gap-3">
                        <Icon size={18} className="mt-0.5 shrink-0" style={{ color: "var(--color-gold)" }} />
                        <div>
                          <div className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>{perk.title}</div>
                          <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>{perk.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Login card */}
              <div className="reveal-right">
                <div
                  className="p-10 rounded-xl text-center relative"
                  style={{ background: "var(--color-card)", border: "1px solid oklch(0.82 0.1 75 / 0.25)" }}
                >
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />

                  <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "oklch(0.82 0.1 75 / 0.1)", border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}>
                    <Lock size={28} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <h3 className="font-display text-2xl mb-3" style={{ color: "var(--color-foreground)" }}>MEMBERS ONLY</h3>
                  <p className="font-sans text-sm mb-8" style={{ color: "var(--color-muted-foreground)" }}>
                    Sign in to access exclusive content and join the Imagineer community.
                  </p>
                  <a href={getLoginUrl()} className="btn-cta inline-flex w-full justify-center">
                    Sign In to Access
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
