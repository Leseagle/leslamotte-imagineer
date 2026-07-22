import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Layers, Package, Palette, Globe, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

const CATEGORIES = ["All", "Branding", "Product Design", "Marketing", "Web & Digital"];

const PROJECTS = [
  {
    title: "Xtra Lite Displays",
    category: "Product Design",
    description:
      "25 patented trade show display products marketed to over 36 countries. A 14-year entrepreneurial journey generating $14M+ in revenue.",
    tags: ["Patent", "Industrial Design", "Global"],
    icon: Package,
  },
  {
    title: "Imagineer Brand Identity",
    category: "Branding",
    description:
      "The Vitruvian Man-inspired logo and complete brand system for Les LaMotte's personal Imagineer platform — encompassing books, music, and speaking.",
    tags: ["Logo", "Brand System", "Identity"],
    icon: Palette,
  },
  {
    title: "Kairos Personal Care",
    category: "Marketing",
    description:
      "Professional marketing materials and brand collateral for Kairos personal care products — photography direction and print design.",
    tags: ["Print", "Photography", "Beauty"],
    icon: Layers,
  },
  {
    title: "DIY Christmas Cabin Kit",
    category: "Product Design",
    description:
      "A detailed, hand-crafted DIY Christmas cabin kit — product design, packaging, and instructional materials.",
    tags: ["Craft", "Packaging", "Holiday"],
    icon: Package,
  },
  {
    title: "SolarTrek Brand & Materials",
    category: "Branding",
    description:
      "Complete brand identity and educational materials for SolarTrek — the DIY solar energy workshop and kit company.",
    tags: ["Logo", "Education", "Solar"],
    icon: Globe,
  },
  {
    title: "Sonrise Album Artwork",
    category: "Marketing",
    description:
      "Album artwork, promotional materials, and visual identity for the Sonrise A New Tomorrow multi-award winning music project.",
    tags: ["Music", "Print", "Visual Identity"],
    icon: Palette,
  },
  {
    title: "Book Cover Design",
    category: "Web & Digital",
    description:
      "Cover design and interior layout for multiple published titles including Imagineer Your Future and the SolarTrek guide.",
    tags: ["Publishing", "Layout", "Typography"],
    icon: Layers,
  },
  {
    title: "Trade Show Display Systems",
    category: "Product Design",
    description:
      "Innovative lightweight display systems for trade shows and exhibitions — designed for portability, durability, and visual impact.",
    tags: ["Industrial", "Trade Show", "Patent"],
    icon: Package,
  },
];

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState("All");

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

  const filtered =
    activeCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <>
      <Helmet>
        <title>Portfolio — Les LaMotte Design &amp; Branding Work</title>
        <meta name="description" content="Browse Les LaMotte’s design portfolio — branding, product design, marketing, and web projects spanning 20+ years of creative work." />
      </Helmet>
      <div
        className="min-h-screen pt-20"
        style={{ background: "var(--color-background)" }}
      >
      {/* ── Page Header ── */}
      <section
        className="py-20 text-center relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.05) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Design & Art</span>
          <h1
            className="font-display mb-4"
            style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}
          >
            PORTFOLIO
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p
            className="font-sans text-base"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            A lifetime of creative work — from patented product design to brand
            identities, album art, and marketing campaigns.
          </p>
          <div className="mt-6">
            <ShareButton url="https://leslamotte.com/portfolio" title="Portfolio — Les LaMotte Design Work" description="Browse Les LaMotte's design portfolio — branding, product design, marketing, and web projects." />
          </div>
        </div>
      </section>

      {/* ── Category Filter ── */}
      <section
        className="py-8 border-b sticky top-20 z-10"
        style={{
          background: "oklch(0.06 0.004 60 / 0.95)",
          borderColor: "var(--color-border)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="container">
          <div className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`btn-outline-gold px-4 py-2 text-sm ${
                  activeCategory === cat
                    ? "!bg-[var(--color-gold)] !text-[oklch(0.06_0.004_60)]"
                    : ""
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Projects Grid ── */}
      <section className="py-16 pb-24">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((project, i) => {
              const Icon = project.icon;
              return (
                <div
                  key={project.title}
                  className={`dark-card reveal delay-${Math.min((i % 3 + 1) * 100, 300)}`}
                >
                  {/* Project visual */}
                  <div
                    className="h-44 flex items-center justify-center relative overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.1 0.004 60) 0%, oklch(0.13 0.007 60) 100%)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center hover-scale"
                      style={{
                        background: "oklch(0.82 0.1 75 / 0.08)",
                        border: "1px solid oklch(0.82 0.1 75 / 0.25)",
                      }}
                    >
                      <Icon size={28} style={{ color: "var(--color-gold)" }} />
                    </div>
                    {/* Category badge */}
                    <div
                      className="absolute top-3 right-3 font-sans text-xs px-2 py-1 rounded"
                      style={{
                        background: "oklch(0.06 0.004 60 / 0.8)",
                        color: "var(--color-gold-dim)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      {project.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3
                      className="font-display text-xl mb-2"
                      style={{ color: "var(--color-foreground)" }}
                    >
                      {project.title}
                    </h3>
                    <p
                      className="font-sans text-sm leading-relaxed mb-4"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-sans text-xs px-2 py-0.5 rounded"
                          style={{
                            background: "var(--color-muted)",
                            color: "var(--color-muted-foreground)",
                            border: "1px solid var(--color-border)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p style={{ color: "var(--color-muted-foreground)" }}>
                No projects in this category.
              </p>
            </div>
          )}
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
            NEED CREATIVE WORK?
          </h3>
          <p
            className="font-sans text-sm mb-6"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Les brings decades of design experience to every project.
            Get in touch to discuss your needs.
          </p>
          <NavLink href="/contact" className="btn-outline-gold inline-flex">
            Contact Les <ArrowRight size={18} />
          </NavLink>
        </div>
      </section>
      </div>
    </>
  );
}
