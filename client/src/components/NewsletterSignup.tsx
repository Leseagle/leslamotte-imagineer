import { useState } from "react";
import { Mail, ArrowRight, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

type Status = "idle" | "loading" | "success" | "duplicate" | "error";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess: (data) => {
      setStatus(data.isNew ? "success" : "duplicate");
      if (data.isNew) {
        setEmail("");
        setFirstName("");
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
    });
  };

  return (
    <div
      className="rounded-xl p-6 md:p-8"
      style={{
        background: "linear-gradient(135deg, oklch(0.09 0.005 60) 0%, oklch(0.07 0.004 60) 100%)",
        border: "1px solid oklch(0.82 0.1 75 / 0.2)",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-5">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{
            background: "oklch(0.82 0.1 75 / 0.12)",
            border: "1px solid oklch(0.82 0.1 75 / 0.3)",
          }}
        >
          <Mail size={16} style={{ color: "var(--color-gold)" }} />
        </div>
        <div>
          <h3
            className="font-display text-lg leading-tight"
            style={{ color: "var(--color-foreground)" }}
          >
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
          style={{
            background: "oklch(0.82 0.1 75 / 0.08)",
            border: "1px solid oklch(0.82 0.1 75 / 0.3)",
          }}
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
          style={{
            background: "oklch(0.82 0.1 75 / 0.05)",
            border: "1px solid oklch(0.82 0.1 75 / 0.2)",
          }}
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
            style={{
              background: "oklch(0.06 0.004 60)",
              border: "1px solid oklch(0.82 0.1 75 / 0.2)",
              color: "var(--color-foreground)",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "oklch(0.82 0.1 75 / 0.5)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "oklch(0.82 0.1 75 / 0.2)";
            }}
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
              style={{
                background: "oklch(0.06 0.004 60)",
                border: "1px solid oklch(0.82 0.1 75 / 0.2)",
                color: "var(--color-foreground)",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "oklch(0.82 0.1 75 / 0.5)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "oklch(0.82 0.1 75 / 0.2)";
              }}
            />
            <button
              type="submit"
              disabled={status === "loading" || !email.trim()}
              className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-sans text-sm font-semibold tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: "oklch(0.38 0.12 10)",
                color: "oklch(0.95 0.005 75)",
                border: "1px solid oklch(0.45 0.12 10)",
              }}
              onMouseEnter={(e) => {
                if (status !== "loading") {
                  (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.44 0.13 10)";
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.38 0.12 10)";
              }}
            >
              {status === "loading" ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <>
                  Subscribe <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>

          {/* Error message */}
          {status === "error" && (
            <div className="flex items-center gap-2">
              <AlertCircle size={14} style={{ color: "oklch(0.65 0.2 25)" }} />
              <p className="font-sans text-xs" style={{ color: "oklch(0.65 0.2 25)" }}>
                {errorMsg}
              </p>
            </div>
          )}

          <p className="font-sans text-xs" style={{ color: "oklch(0.45 0.004 60)" }}>
            No spam, ever. Unsubscribe anytime.
          </p>
        </form>
      )}
    </div>
  );
}
