import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, Package, Mail, CreditCard, Calendar, ArrowRight, Music, ShoppingBag, AlertCircle, Loader2, Download } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

function formatCurrency(amountInCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}

function formatCardBrand(brand: string | null) {
  if (!brand) return "Card";
  return brand.charAt(0).toUpperCase() + brand.slice(1);
}

export default function OrderSuccess() {
  useEffect(() => {
    document.title = "Order Confirmed — Les LaMotte Imagineer";
    window.scrollTo(0, 0);
  }, []);

  const search = useSearch();
  const params = new URLSearchParams(search);
  const sessionId = params.get("session_id") ?? "";

  const { data, isLoading, error } = trpc.shop.getOrderSummary.useQuery(
    { sessionId },
    { enabled: !!sessionId, retry: false }
  );

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <div className="text-center">
          <Loader2 size={40} className="animate-spin mx-auto mb-4" style={{ color: "var(--color-gold)" }} />
          <p className="font-sans text-sm tracking-widest uppercase" style={{ color: "var(--color-muted)" }}>
            Loading your order…
          </p>
        </div>
      </div>
    );
  }

  // ── Error / no session ─────────────────────────────────────────────────────
  if (!sessionId || error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--color-background)" }}>
        <div className="max-w-md w-full text-center">
          <AlertCircle size={48} className="mx-auto mb-4" style={{ color: "oklch(0.65 0.18 25)" }} />
          <h1 className="font-display text-3xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
            ORDER NOT FOUND
          </h1>
          <p className="font-sans text-sm mb-8" style={{ color: "var(--color-muted)" }}>
            {!sessionId
              ? "No order session was found. If you completed a purchase, check your email for a confirmation."
              : "We couldn't load your order details. Your payment may still have been processed — check your email for a receipt from Stripe."}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded font-sans text-sm font-semibold tracking-widest uppercase transition-all"
              style={{ background: "var(--color-cta)", color: "#fff" }}
            >
              <ShoppingBag size={14} /> Visit Shop
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // TypeScript guard — data is guaranteed non-null here (loading/error handled above)
  if (!data) return null;

  const isMusic = data.lineItems.some((item) =>
    ["album", "sunrise", "gospel", "country", "digital"].some((kw) =>
      item.name.toLowerCase().includes(kw)
    )
  );

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Hero confirmation banner */}
      <div
        className="relative py-20 px-4 text-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, oklch(0.12 0.008 60) 0%, oklch(0.16 0.015 60) 50%, oklch(0.12 0.008 60) 100%)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="relative z-10 max-w-2xl mx-auto">
          {/* Gold check icon */}
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 mx-auto"
            style={{ background: "oklch(0.82 0.1 75 / 0.15)", border: "2px solid oklch(0.82 0.1 75 / 0.4)" }}
          >
            <CheckCircle size={36} style={{ color: "oklch(0.82 0.1 75)" }} />
          </div>

          <div
            className="inline-block font-sans text-xs tracking-widest uppercase px-3 py-1 rounded mb-4"
            style={{ background: "oklch(0.82 0.1 75 / 0.12)", color: "oklch(0.82 0.1 75)", border: "1px solid oklch(0.82 0.1 75 / 0.3)" }}
          >
            {isMusic ? "Digital Purchase Confirmed" : "Order Confirmed"}
          </div>

          <h1 className="font-display text-4xl md:text-5xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
            THANK YOU{data.customerName ? `, ${data.customerName.split(" ")[0].toUpperCase()}` : ""}!
          </h1>
          <p className="font-sans text-base" style={{ color: "var(--color-muted)" }}>
            {isMusic
              ? "Your digital album purchase is complete. A download link will be sent to your email."
              : "Your order has been placed successfully. You'll receive a confirmation email shortly."}
          </p>
        </div>
      </div>

      {/* Order summary card */}
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Order items */}
        <div
          className="rounded-lg overflow-hidden mb-6"
          style={{ border: "1px solid var(--color-border)", background: "oklch(0.14 0.008 60)" }}
        >
          <div
            className="px-6 py-4 flex items-center gap-2"
            style={{ borderBottom: "1px solid var(--color-border)", background: "oklch(0.12 0.008 60)" }}
          >
            <Package size={16} style={{ color: "oklch(0.82 0.1 75)" }} />
            <span className="font-sans text-xs tracking-widest uppercase font-semibold" style={{ color: "var(--color-foreground)" }}>
              Order Items
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
            {data.lineItems.map((item, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex-shrink-0 w-9 h-9 rounded flex items-center justify-center"
                    style={{ background: "oklch(0.82 0.1 75 / 0.1)" }}
                  >
                    {isMusic ? (
                      <Music size={16} style={{ color: "oklch(0.82 0.1 75)" }} />
                    ) : (
                      <ShoppingBag size={16} style={{ color: "oklch(0.82 0.1 75)" }} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-medium truncate" style={{ color: "var(--color-foreground)" }}>
                      {item.name}
                    </p>
                    <p className="font-sans text-xs" style={{ color: "var(--color-muted)" }}>
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-sans text-sm font-semibold flex-shrink-0" style={{ color: "oklch(0.82 0.1 75)" }}>
                  {formatCurrency(item.amountTotal, item.currency)}
                </span>
              </div>
            ))}
          </div>
          {/* Total row */}
          <div
            className="px-6 py-4 flex items-center justify-between"
            style={{ borderTop: "1px solid var(--color-border)", background: "oklch(0.12 0.008 60)" }}
          >
            <span className="font-sans text-sm font-semibold tracking-wide" style={{ color: "var(--color-foreground)" }}>
              Total Paid
            </span>
            <span className="font-display text-xl tracking-wider" style={{ color: "oklch(0.82 0.1 75)" }}>
              {formatCurrency(data.amountTotal, data.currency)}
            </span>
          </div>
        </div>

        {/* Order details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {/* Email */}
          {data.customerEmail && (
            <div
              className="rounded-lg px-5 py-4 flex items-start gap-3"
              style={{ border: "1px solid var(--color-border)", background: "oklch(0.14 0.008 60)" }}
            >
              <Mail size={16} className="mt-0.5 flex-shrink-0" style={{ color: "oklch(0.82 0.1 75)" }} />
              <div>
                <p className="font-sans text-xs tracking-widest uppercase mb-1" style={{ color: "var(--color-muted)" }}>
                  Confirmation Sent To
                </p>
                <p className="font-sans text-sm font-medium break-all" style={{ color: "var(--color-foreground)" }}>
                  {data.customerEmail}
                </p>
              </div>
            </div>
          )}

          {/* Payment method */}
          {data.cardLast4 && (
            <div
              className="rounded-lg px-5 py-4 flex items-start gap-3"
              style={{ border: "1px solid var(--color-border)", background: "oklch(0.14 0.008 60)" }}
            >
              <CreditCard size={16} className="mt-0.5 flex-shrink-0" style={{ color: "oklch(0.82 0.1 75)" }} />
              <div>
                <p className="font-sans text-xs tracking-widest uppercase mb-1" style={{ color: "var(--color-muted)" }}>
                  Payment Method
                </p>
                <p className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>
                  {formatCardBrand(data.cardBrand)} ending in {data.cardLast4}
                </p>
              </div>
            </div>
          )}

          {/* Date */}
          <div
            className="rounded-lg px-5 py-4 flex items-start gap-3"
            style={{ border: "1px solid var(--color-border)", background: "oklch(0.14 0.008 60)" }}
          >
            <Calendar size={16} className="mt-0.5 flex-shrink-0" style={{ color: "oklch(0.82 0.1 75)" }} />
            <div>
              <p className="font-sans text-xs tracking-widest uppercase mb-1" style={{ color: "var(--color-muted)" }}>
                Order Date
              </p>
              <p className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>
                {new Date(data.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Order reference */}
          <div
            className="rounded-lg px-5 py-4 flex items-start gap-3"
            style={{ border: "1px solid var(--color-border)", background: "oklch(0.14 0.008 60)" }}
          >
            <Package size={16} className="mt-0.5 flex-shrink-0" style={{ color: "oklch(0.82 0.1 75)" }} />
            <div>
              <p className="font-sans text-xs tracking-widest uppercase mb-1" style={{ color: "var(--color-muted)" }}>
                Order Reference
              </p>
              <p className="font-sans text-xs font-mono break-all" style={{ color: "var(--color-foreground)" }}>
                {data.sessionId.slice(0, 28)}…
              </p>
            </div>
          </div>
        </div>

        {/* Download Receipt */}
        <DownloadReceiptButton sessionId={data.sessionId} />

        {/* CTA buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          {isMusic ? (
            <Link
              href="/music-store"
              className="inline-flex items-center gap-2 px-8 py-3 rounded font-sans text-sm font-semibold tracking-widest uppercase transition-all"
              style={{ background: "var(--color-cta)", color: "#fff" }}
            >
              <Music size={14} /> Browse More Music <ArrowRight size={14} />
            </Link>
          ) : (
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3 rounded font-sans text-sm font-semibold tracking-widest uppercase transition-all"
              style={{ background: "var(--color-cta)", color: "#fff" }}
            >
              <ShoppingBag size={14} /> Back to Shop <ArrowRight size={14} />
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all"
            style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
          >
            Return Home
          </Link>
        </div>

        {/* Support note */}
        <p className="text-center font-sans text-xs mt-8" style={{ color: "var(--color-muted)" }}>
          Questions about your order?{" "}
          <Link href="/contact" className="underline" style={{ color: "oklch(0.82 0.1 75)" }}>
            Contact us
          </Link>{" "}
          and we'll be happy to help.
        </p>
      </div>
    </div>
  );
}

// ── Download Receipt Button ────────────────────────────────────────────────
function DownloadReceiptButton({ sessionId }: { sessionId: string }) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    toast.info("Preparing your receipt…");
    try {
      const res = await fetch(`/api/receipt/${encodeURIComponent(sessionId)}`);
      if (!res.ok) throw new Error("Failed to generate receipt");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${sessionId.slice(-12)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Receipt downloaded!");
    } catch {
      toast.error("Could not download receipt. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex justify-center mb-6">
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="inline-flex items-center gap-2 px-8 py-3 rounded border font-sans text-sm font-semibold tracking-widest uppercase transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          borderColor: "oklch(0.82 0.1 75)",
          color: "oklch(0.82 0.1 75)",
          background: "oklch(0.82 0.1 75 / 0.06)",
        }}
      >
        {downloading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Download size={14} />
        )}
        {downloading ? "Preparing…" : "Download Receipt (PDF)"}
      </button>
    </div>
  );
}
