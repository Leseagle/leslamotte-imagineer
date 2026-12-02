import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CreditCard, FlaskConical, Lock, Loader2, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function TestCheckout() {
  useEffect(() => {
    document.title = "Temporary Stripe Test Checkout — Les LaMotte";
    window.scrollTo(0, 0);
  }, []);

  const search = useSearch();
  const params = new URLSearchParams(search);
  const sessionId = params.get("session_id") ?? "";

  const { data, isLoading, error } = trpc.music.getDemoOrder.useQuery(
    { sessionId },
    { enabled: Boolean(sessionId), retry: false }
  );
  const completeOrder = trpc.music.completeDemoOrder.useMutation();

  const [customerName, setCustomerName] = useState("Test Buyer");
  const [customerEmail, setCustomerEmail] = useState("les@leslamotte.com");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (data?.customerName) setCustomerName(data.customerName);
    if (data?.customerEmail) setCustomerEmail(data.customerEmail);
  }, [data]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    setSubmitting(true);
    try {
      const res = await completeOrder.mutateAsync({
        sessionId,
        customerEmail,
        customerName,
      });
      toast.success("Test payment approved! Unlocking downloads…");
      window.location.href = res.redirectUrl;
    } catch (err: any) {
      toast.error(err?.message || "Could not complete test payment.");
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <Loader2 size={36} className="animate-spin" style={{ color: "#d4a843" }} />
      </div>
    );
  }

  if (!sessionId || error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--color-background)" }}>
        <div className="max-w-md text-center">
          <AlertCircle size={44} className="mx-auto mb-4" style={{ color: "#d44a3a" }} />
          <h1 className="font-display text-3xl tracking-wider mb-3" style={{ color: "var(--color-foreground)" }}>
            TEST SESSION NOT FOUND
          </h1>
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
            This temporary test checkout session has expired or is invalid.
          </p>
          <Link href="/music-store" className="btn-outline-gold px-6 py-3">
            Return to Music Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-4" style={{ background: "var(--color-background)" }}>
      <div className="max-w-3xl mx-auto">
        <Link
          href="/music-store"
          className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-widest mb-6"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          <ArrowLeft size={14} /> Back to Music Store
        </Link>

        {/* Test Mode Banner */}
        <div
          className="rounded-lg p-4 mb-6 flex items-start gap-3 border"
          style={{
            background: "rgba(212,168,67,0.1)",
            borderColor: "rgba(212,168,67,0.4)",
          }}
        >
          <FlaskConical size={18} className="shrink-0 mt-0.5" style={{ color: "#d4a843" }} />
          <div>
            <div className="font-sans text-sm font-semibold" style={{ color: "#d4a843" }}>
              Temporary Stripe Test Mode Sandbox
            </div>
            <p className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              No real credit card is charged. Once Les creates his Stripe account ({data.stripeAccountEmail}) and adds{" "}
              <code className="text-[#d4a843]">STRIPE_SECRET_KEY</code> (<code className="text-[#d4a843]">sk_test_...</code> or{" "}
              <code className="text-[#d4a843]">sk_live_...</code>) in Hostinger, this automatically switches to hosted Stripe Checkout.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Order Summary */}
          <div className="rounded-xl border p-6" style={{ borderColor: "var(--color-border)", background: "#1e1b17" }}>
            <h2 className="font-display text-2xl tracking-wider mb-1" style={{ color: "var(--color-foreground)" }}>
              ORDER SUMMARY
            </h2>
            <p className="font-sans text-xs mb-5" style={{ color: "var(--color-muted-foreground)" }}>
              Les LaMotte Music Store
            </p>

            <div className="space-y-3 mb-6">
              {data.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-3 pb-3 border-b"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <div>
                    <div className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>
                      {item.name}
                    </div>
                    <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                      Qty {item.quantity}
                    </div>
                  </div>
                  <div className="font-sans text-sm font-semibold shrink-0" style={{ color: "#d4a843" }}>
                    {formatUsd(item.amountTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
                Test Total
              </span>
              <span className="font-display text-2xl tracking-wider" style={{ color: "#d4a843" }}>
                {formatUsd(data.amountTotal)}
              </span>
            </div>
          </div>

          {/* Simulated Stripe Payment Form */}
          <form
            onSubmit={handleComplete}
            className="rounded-xl border p-6 space-y-4"
            style={{ borderColor: "var(--color-border)", background: "#231f1b" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
                TEST PAYMENT
              </h2>
              <span
                className="px-2.5 py-1 rounded text-[11px] font-mono uppercase"
                style={{ background: "rgba(212,168,67,0.15)", color: "#d4a843" }}
              >
                TEST MODE
              </span>
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Full Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2.5 rounded border font-sans text-sm"
                style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Email (for receipt &amp; downloads)
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded border font-sans text-sm"
                style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Stripe Test Card (Pre-filled)
              </label>
              <div
                className="px-3.5 py-2.5 rounded border flex items-center justify-between font-mono text-sm"
                style={{ background: "#161410", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              >
                <span className="flex items-center gap-2">
                  <CreditCard size={15} style={{ color: "#d4a843" }} />
                  4242 •••• •••• 4242
                </span>
                <span className="text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                  12/30 · 424
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded font-sans text-sm font-semibold tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background: "#d4a843", color: "#161410" }}
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              {submitting ? "Approving Test Payment…" : `Complete Test Payment (${formatUsd(data.amountTotal)})`}
            </button>

            <p className="font-sans text-[11px] flex items-center justify-center gap-1.5" style={{ color: "var(--color-muted-foreground)" }}>
              <Lock size={11} /> Simulated checkout — unlocks instant downloads &amp; PDF receipt
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
