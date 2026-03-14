import { useEffect } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, ArrowRight, Music, ShoppingBag } from "lucide-react";

export default function OrderSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const productName = params.get("product") ?? "your order";

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Order Confirmed — Les LaMotte Imagineer";
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-32" style={{ background: "var(--color-background)" }}>
      {/* Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 40% at 50% 30%, oklch(0.5 0.15 150 / 0.08), transparent)" }}
      />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Icon */}
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 border-2"
          style={{ borderColor: "oklch(0.5 0.15 150)", background: "oklch(0.5 0.15 150 / 0.1)" }}
        >
          <CheckCircle size={40} style={{ color: "oklch(0.7 0.15 150)" }} />
        </div>

        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
          style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "oklch(0.82 0.1 75 / 0.08)" }}
        >
          Order Confirmed
        </div>

        <h1 className="font-display text-4xl md:text-5xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
          THANK YOU!
        </h1>

        <p className="font-serif italic text-lg mb-3" style={{ color: "var(--color-gold)" }}>
          Your purchase of <span className="not-italic font-semibold">"{productName}"</span> is confirmed.
        </p>

        <p className="font-sans text-sm leading-relaxed mb-10" style={{ color: "var(--color-muted)" }}>
          A confirmation email will be sent to you shortly. If you purchased a digital product, download instructions will be included in your receipt. Thank you for supporting Les LaMotte's work.
        </p>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-10">
          <div className="h-px flex-1" style={{ background: "var(--color-border)" }} />
          <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-muted)" }}>Continue Exploring</span>
          <div className="h-px flex-1" style={{ background: "var(--color-border)" }} />
        </div>

        {/* CTAs */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/music-store"
            className="inline-flex items-center gap-2 px-6 py-3 rounded border font-sans text-sm font-medium transition-all duration-200"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
          >
            <Music size={14} /> Music Store
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded border font-sans text-sm font-medium transition-all duration-200"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
          >
            <ShoppingBag size={14} /> Shop
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded font-sans text-sm font-semibold tracking-wide transition-all duration-200"
            style={{ background: "var(--color-cta)", color: "#fff" }}
          >
            Home <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
