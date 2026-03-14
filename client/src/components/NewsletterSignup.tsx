import { useState } from "react";
import { Mail, ArrowRight, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

type Status = "idle" | "loading" | "success" | "duplicate" | "error";

const inputStyle = {
  background: "var(--color-background)",
  border: "1px solid rgba(212,168,67,0.2)",
  color: "var(--color-foreground)",
};

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess: (data) => {
      setStatus(data.isNew ? "success" : "duplicate");
      if (data.isNew) {
        setEmail("");
        setFirstName("");
        setMarketingConsent(false);
      }
    },
    onError: (err) => {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setErrorMsg("");
    subscribe.mutate({
      email: email.trim(),
      firstName: firstName.trim() || undefined,
      source: "footer",
      marketingConsent,
    });
  };

  return (
    <div
      className="rounded-xl p-6 md:p-8"
      style={{
        background: "linear-gradient(135deg, var(--color-card) 0%, #121110 100%)",
        border: "1px solid rgba(212,168,67,0.2)",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-5">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{
            background: "rgba(212,168,67,0.12)",
            border: "1px solid rgba(212,168,67,0.3)",
          }}
        >
          <Mail size={16} style={{ color: "var(--color-gold)" }} />
        </div>
        <div>
          <h3 className="font-display text-lg leading-tight" style={{ color: "var(--color-foreground)" }}>
            JOIN THE IMAGINEER LIST
          </h3>
          <p className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
            Inspiration, new releases, and exclusive content — straight to your inbox.
          </p>
        </div>
      </div>

      {/* Success state */}
      {status === "success" && (
        <div
          className="flex items-center gap-3 p-4 rounded-lg"
          style={{ background: "rgba(212,168,67,0.08)", border: "1px solid rgba(212,168,67,0.3)" }}
        >
          <CheckCircle size={18} style={{ color: "var(--color-gold)" }} />
          <div>
            <p className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
              You're on the list!
            </p>
            <p className="font-sans text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              Welcome to the Imagineer community. Watch your inbox.
            </p>
          </div>
        </div>
      )}

      {/* Already subscribed state */}
      {status === "duplicate" && (
        <div
          className="flex items-center gap-3 p-4 rounded-lg"
          style={{ background: "rgba(212,168,67,0.05)", border: "1px solid rgba(212,168,67,0.2)" }}
        >
          <CheckCircle size={18} style={{ color: "var(--color-gold-dim)" }} />
          <div>
            <p className="font-sans text-sm font-semibold" style={{ color: "var(--color-foreground)" }}>
              Already subscribed!
            </p>
            <p className="font-sans text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              That email is already on the Imagineer List.
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      {status !== "success" && status !== "duplicate" && (
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* First name (optional) */}
          <input
            type="text"
            placeholder="First name (optional)"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            disabled={status === "loading"}
            className="w-full px-4 py-2.5 rounded-lg font-sans text-sm outline-none transition-all disabled:opacity-50"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.5)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.2)"; }}
          />

          {/* Email + submit */}
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={status === "loading"}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-lg font-sans text-sm outline-none transition-all disabled:opacity-50"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.2)"; }}
            />
            <button
              type="submit"
              disabled={status === "loading" || !email.trim()}
              className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-sans text-sm font-semibold tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "var(--color-secondary)", color: "var(--color-foreground)", border: "1px solid #7d2030" }}
              onMouseEnter={(e) => { if (status !== "loading") (e.currentTarget as HTMLButtonElement).style.background = "#7d2030"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--color-secondary)"; }}
            >
              {status === "loading" ? <Loader2 size={15} className="animate-spin" /> : <><span>Subscribe</span><ArrowRight size={14} /></>}
            </button>
          </div>

          {/* Marketing consent opt-in */}
          <label
            className="flex items-start gap-2.5 cursor-pointer group"
            style={{ userSelect: "none" }}
          >
            <div className="relative shrink-0 mt-0.5">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                disabled={status === "loading"}
                className="sr-only"
              />
              <div
                className="w-4 h-4 rounded transition-all"
                style={{
                  background: marketingConsent ? "var(--color-gold)" : "transparent",
                  border: `1.5px solid ${marketingConsent ? "var(--color-gold)" : "rgba(212,168,67,0.4)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onClick={() => setMarketingConsent(!marketingConsent)}
              >
                {marketingConsent && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="var(--color-background)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
            <span
              className="font-sans text-xs leading-relaxed"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              I agree to receive marketing emails from Les LaMotte, including news about books, music, speaking events, and exclusive offers. I can unsubscribe at any time.
            </span>
          </label>

          {/* Error message */}
          {status === "error" && (
            <div className="flex items-center gap-2">
              <AlertCircle size={14} style={{ color: "#c0392b" }} />
              <p className="font-sans text-xs" style={{ color: "#c0392b" }}>{errorMsg}</p>
            </div>
          )}

          <p className="font-sans text-xs" style={{ color: "#6e6c68" }}>
            No spam, ever. Unsubscribe anytime.
          </p>
        </form>
      )}
    </div>
  );
}
