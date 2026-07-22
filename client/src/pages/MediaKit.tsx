import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { trpc } from "@/lib/trpc";
import { Download, FileText, Image, User, Newspaper, Package, ExternalLink } from "lucide-react";
import ShareButton from "@/components/ShareButton";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

type Category = "all" | "headshot" | "logo" | "bio" | "press-release" | "other";

const CATEGORY_LABELS: Record<string, string> = {
  all: "All Assets",
  headshot: "Headshots",
  logo: "Logos",
  bio: "Bios",
  "press-release": "Press Releases",
  other: "Other",
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  headshot: <User size={14} />,
  logo: <Image size={14} />,
  bio: <FileText size={14} />,
  "press-release": <Newspaper size={14} />,
  other: <Package size={14} />,
};

function getCategoryColor(cat: string) {
  switch (cat) {
    case "headshot": return "bg-blue-900/40 text-blue-300 border-blue-700/30";
    case "logo": return "bg-purple-900/40 text-purple-300 border-purple-700/30";
    case "bio": return "bg-emerald-900/40 text-emerald-300 border-emerald-700/30";
    case "press-release": return "bg-amber-900/40 text-amber-300 border-amber-700/30";
    default: return "bg-white/10 text-white/60 border-white/10";
  }
}

function isImage(fileType?: string | null) {
  return fileType?.startsWith("image/");
}

export default function MediaKitPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const { data: assets = [], isLoading } = trpc.mediaKit.list.useQuery();

  const filtered = activeCategory === "all"
    ? assets
    : assets.filter((a) => a.category === activeCategory);

  const categories: Category[] = ["all", "headshot", "logo", "bio", "press-release", "other"];
  const counts: Record<string, number> = { all: assets.length };
  for (const a of assets) {
    counts[a.category] = (counts[a.category] ?? 0) + 1;
  }

  return (
    <>
      <Helmet>
        <title>Media Kit | Les LaMotte</title>
        <meta name="description" content="Download press assets, headshots, logos, bios, and press releases for Les LaMotte." />
      </Helmet>

      {/* Hero */}
      <section className="relative pt-32 pb-16 px-6 text-center bg-gradient-to-b from-black to-[#0a0a0a]">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block text-[#c9a84c] font-display uppercase tracking-[0.25em] text-xs mb-4 border border-[#c9a84c]/30 px-4 py-1 rounded-full">
            Press &amp; Media
          </span>
          <h1 className="font-display text-5xl md:text-6xl text-white mb-4">
            Media <span className="text-[#c9a84c]">Kit</span>
          </h1>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            Download official press assets — headshots, logos, bios, and press releases — for use in publications, broadcasts, and media coverage.
          </p>
          <div className="mt-6 flex justify-center">
            <ShareButton />
          </div>
        </div>
      </section>

      {/* Category filter */}
      <section className="sticky top-[64px] z-20 bg-[#0a0a0a]/95 backdrop-blur border-b border-white/5 px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-display uppercase tracking-widest border transition-all ${
                activeCategory === cat
                  ? "bg-[#c9a84c] text-black border-[#c9a84c]"
                  : "bg-white/5 text-white/50 border-white/10 hover:border-white/30 hover:text-white"
              }`}
            >
              {cat !== "all" && CATEGORY_ICONS[cat]}
              {CATEGORY_LABELS[cat]}
              {counts[cat] !== undefined && counts[cat] > 0 && (
                <span className={`ml-1 text-[10px] ${activeCategory === cat ? "text-black/70" : "text-white/30"}`}>
                  {counts[cat]}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Assets grid */}
      <section className="px-6 py-12 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-xl h-56 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-white/30">
            <Package size={40} className="mx-auto mb-4 opacity-30" />
            <p className="font-display uppercase tracking-widest text-sm">
              {assets.length === 0 ? "Media kit assets coming soon." : "No assets in this category."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((asset) => (
              <div
                key={asset.id}
                className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-[#c9a84c]/40 transition-all"
              >
                {/* Thumbnail / preview */}
                {asset.thumbnailUrl || isImage(asset.fileType) ? (
                  <div className="h-40 bg-black/40 overflow-hidden">
                    <img
                      src={asset.thumbnailUrl ?? asset.fileUrl}
                      alt={asset.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : (
                  <div className="h-40 bg-black/40 flex items-center justify-center">
                    <FileText size={40} className="text-white/20" />
                  </div>
                )}

                {/* Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-white font-display text-sm uppercase tracking-wide leading-tight flex-1">
                      {asset.title}
                    </h3>
                    <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border font-display uppercase tracking-wider shrink-0 ${getCategoryColor(asset.category)}`}>
                      {CATEGORY_ICONS[asset.category]}
                      {CATEGORY_LABELS[asset.category]}
                    </span>
                  </div>
                  {asset.description && (
                    <p className="text-white/40 text-xs mt-1 line-clamp-2">{asset.description}</p>
                  )}
                  <a
                    href={asset.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="mt-3 flex items-center gap-2 text-[#c9a84c] text-xs font-display uppercase tracking-widest hover:text-[#e0be6e] transition-colors"
                  >
                    <Download size={13} />
                    Download
                    <ExternalLink size={11} className="opacity-50" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact note */}
      <section className="px-6 pb-10 text-center">
        <p className="text-white/30 text-sm max-w-md mx-auto">
          Need additional assets or have questions about usage rights?{" "}
          <NavLink href="/contact" className="text-[#c9a84c] hover:underline">Contact us</NavLink>.
        </p>
      </section>

      {/* Business Proposals Form */}
      <section className="px-6 pb-24">
        <div className="max-w-lg mx-auto">
          <div className="border border-[#c9a84c]/30 rounded-2xl p-8 bg-black/40 backdrop-blur-sm">
            <div className="text-center mb-6">
              <span className="text-[#c9a84c] text-xs font-display uppercase tracking-[0.25em]">Inquiries</span>
              <h2 className="text-white font-display text-2xl uppercase tracking-widest mt-1">Business Proposals Only</h2>
              <p className="text-white/40 text-sm mt-2">For licensing, partnerships, and commercial opportunities.</p>
            </div>
            <BusinessProposalForm />
          </div>
        </div>
      </section>
    </>
  );
}

function BusinessProposalForm() {
  const [form, setForm] = React.useState({ name: "", companyName: "", email: "", phone: "" });
  const [submitted, setSubmitted] = React.useState(false);
  const submit = trpc.businessProposal.submit.useMutation({
    onSuccess: () => setSubmitted(true),
  });
  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-[#c9a84c] text-4xl mb-3">✓</div>
        <p className="text-white font-display uppercase tracking-widest text-sm">Proposal Received</p>
        <p className="text-white/40 text-xs mt-2">We’ll be in touch shortly.</p>
      </div>
    );
  }
  return (
    <form onSubmit={e => { e.preventDefault(); submit.mutate(form); }} className="space-y-4">
      <div>
        <label className="block text-white/50 text-xs uppercase tracking-widest mb-1">Name *</label>
        <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#c9a84c]/60 transition-colors" placeholder="Your full name" />
      </div>
      <div>
        <label className="block text-white/50 text-xs uppercase tracking-widest mb-1">Company Name *</label>
        <input required value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#c9a84c]/60 transition-colors" placeholder="Your company" />
      </div>
      <div>
        <label className="block text-white/50 text-xs uppercase tracking-widest mb-1">Email Address *</label>
        <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#c9a84c]/60 transition-colors" placeholder="you@company.com" />
      </div>
      <div>
        <label className="block text-white/50 text-xs uppercase tracking-widest mb-1">Phone Number *</label>
        <input required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#c9a84c]/60 transition-colors" placeholder="+1 (555) 000-0000" />
      </div>
      {submit.error && <p className="text-red-400 text-xs">{submit.error.message}</p>}
      <button type="submit" disabled={submit.isPending}
        className="w-full py-3 bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display text-xs uppercase tracking-[0.2em] rounded-lg transition-colors disabled:opacity-50">
        {submit.isPending ? "Submitting…" : "Submit Proposal"}
      </button>
    </form>
  );
}
