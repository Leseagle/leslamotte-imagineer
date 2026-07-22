import { useEffect } from "react";
import { Zap, Sun, BookOpen, Users, ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

const FEATURES = [
  {
    icon: Sun,
    title: "DIY Solar Charger Kit",
    desc: "Build your own free energy solar charger — one of the best in terms of performance, price, and portability.",
  },
  {
    icon: Users,
    title: "Hands-On Workshops",
    desc: "Interactive workshops teaching solar-powered device building and off-grid system design for all ages.",
  },
  {
    icon: BookOpen,
    title: "Instructional Book",
    desc: "Step-by-step guide: Build Your FREE ENERGY Solar Charger! — available on Amazon.",
  },
  {
    icon: Zap,
    title: "Free Energy Solutions",
    desc: "Learn to harness the sun's power for everyday devices — practical, affordable, and empowering.",
  },
];

export default function SolarTrek() {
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
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.06) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">DIY Free Energy Since 2010</span>
          <h1 className="font-display mb-4" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}>
            SOLAR<span style={{ color: "var(--color-gold)" }}>TREK</span>
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p className="font-sans text-base" style={{ color: "var(--color-muted-foreground)" }}>
            Empowering people to build their own free energy solutions since 2010.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="reveal-left">
              <div
                className="aspect-square rounded-xl flex items-center justify-center max-w-sm mx-auto w-full relative"
                style={{
                  background: "linear-gradient(135deg, oklch(0.1 0.004 60) 0%, oklch(0.14 0.008 60) 100%)",
                  border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                  boxShadow: "0 0 60px oklch(0.82 0.1 75 / 0.08)",
                }}
              >
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: "var(--color-gold)" }} />
                <div className="text-center p-8">
                  <Sun size={64} style={{ color: "var(--color-gold)", margin: "0 auto 1.5rem" }} />
                  <div className="font-display text-3xl mb-2" style={{ color: "var(--color-gold)" }}>SOLAR</div>
                  <div className="font-display text-3xl mb-3" style={{ color: "var(--color-foreground)" }}>TREK</div>
                  <div className="gold-badge inline-block">Free Energy Solutions</div>
                </div>
              </div>
            </div>
            <div className="reveal-right space-y-6">
              <span className="gold-badge">The Mission</span>
              <h2 className="font-display" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--color-foreground)" }}>
                LEARN · PREPARE · POWER UP
              </h2>
              <blockquote className="pull-quote">
                "One of the best solar chargers available today in terms of performance, price, and portability."
              </blockquote>
              <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                SolarTrek was born from Les's passion for practical innovation. Since 2010, he has been teaching people how to build their own solar-powered chargers and off-grid systems — making free energy accessible to everyone.
              </p>
              <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                The SolarTrek kit is designed to be built by anyone — from beginners to experienced makers. Workshops are hands-on, fun, and educational for all ages.
              </p>
              <a
                href="https://www.amazon.com/Build-ENERGY-Solar-Charger-Yourself-ebook/dp/B09TX2DMFL"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold inline-flex"
              >
                Get the Book <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16" style={{ background: "oklch(0.07 0.004 60)", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container">
          <div className="reveal text-center mb-12">
            <span className="gold-badge mb-4 inline-block">What We Offer</span>
            <h2 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}>
              THE SOLARTREK EXPERIENCE
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className={`dark-card reveal delay-${(i + 1) * 100} p-6 text-center`}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "oklch(0.82 0.1 75 / 0.1)", border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}>
                    <Icon size={22} style={{ color: "var(--color-gold)" }} />
                  </div>
                  <h3 className="font-display text-lg mb-2" style={{ color: "var(--color-foreground)" }}>{feat.title}</h3>
                  <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center reveal" style={{ borderTop: "1px solid var(--color-border)" }}>
        <div className="container max-w-xl">
          <h3 className="font-display text-3xl mb-4" style={{ color: "var(--color-foreground)" }}>BOOK A WORKSHOP</h3>
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
            Bring SolarTrek to your school, community, or organization. Contact Les to schedule a hands-on workshop.
          </p>
          <NavLink href="/contact" className="btn-outline-gold inline-flex">
            Contact Les <ArrowRight size={18} />
          </NavLink>
        </div>
      </section>
    </div>
  );
}
