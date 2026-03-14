import { useEffect, useRef, useState } from "react";
import { X, Mail, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";
import AssistantChatBot from "./AssistantChatBot";

// After a successful subscription, suppress for 30 days across sessions
const SUBSCRIBED_KEY = "les_newsletter_subscribed";
const SUPPRESS_DAYS = 30;
// Per-session key: show once per browser session on the Home page
const SESSION_KEY = "les_newsletter_popup_shown";
const DELAY_MS = 3000;

function hasSubscribedRecently(): boolean {
  try {
    const raw = localStorage.getItem(SUBSCRIBED_KEY);
    if (!raw) return false;
    const { until } = JSON.parse(raw) as { until: number };
    return Date.now() < until;
  } catch {
    return false;
  }
}

function markSubscribed() {
  try {
    const until = Date.now() + SUPPRESS_DAYS * 24 * 60 * 60 * 1000;
    localStorage.setItem(SUBSCRIBED_KEY, JSON.stringify({ until }));
  } catch {
    // ignore storage errors
  }
}

function hasShownThisSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markShownThisSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // ignore
  }
}

function shouldShowPopup(): boolean {
  // Never show if user subscribed recently
  if (hasSubscribedRecently()) return false;
  // Only show once per browser session
  if (hasShownThisSession()) return false;
  return true;
}

function dismissPopup() {
  // Just mark as shown this session — does NOT suppress future sessions
  markShownThisSession();
}

export default function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error" | "duplicate">("idle");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess: (data) => {
      if (!data.isNew) {
        setStatus("duplicate");
      } else {
        setStatus("success");
      }
      markSubscribed();
      markShownThisSession();
      // Close popup after a short delay, then open the assistant
      setTimeout(() => {
        closePopup();
        setTimeout(() => setAssistantOpen(true), 500);
      }, 2500);
    },
    onError: () => {
      setStatus("error");
    },
  });

  useEffect(() => {
    if (!shouldShowPopup()) return;

    timerRef.current = setTimeout(() => {
      setMounted(true);
      // Small delay so CSS transition fires after mount
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    }, DELAY_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function closePopup() {
    setVisible(false);
    dismissPopup();
    setTimeout(() => setMounted(false), 400);
  }

  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === overlayRef.current) closePopup();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    subscribe.mutate({ email: email.trim(), firstName: firstName.trim() || undefined, marketingConsent, source: "popup" });
  }

  // Keyboard: close on Escape
  useEffect(() => {
    if (!mounted) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closePopup();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mounted]);

  if (!mounted && !assistantOpen) return null;

  return (
    <>
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label="Newsletter signup"
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 sm:p-6"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.35s ease",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{
          background: "linear-gradient(160deg, #1a1410 0%, #0f0c09 100%)",
          border: "1px solid rgba(212, 168, 67, 0.35)",
          transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.97)",
          transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease",
          opacity: visible ? 1 : 0,
        }}
      >
        {/* Gold top accent bar */}
        <div
          className="h-1 w-full"
          style={{ background: "linear-gradient(90deg, transparent, #d4a843, transparent)" }}
        />

        {/* Close button */}
        <button
          onClick={closePopup}
          aria-label="Close newsletter popup"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)";
            (e.currentTarget as HTMLButtonElement).style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
            (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.5)";
          }}
        >
          <X size={14} />
        </button>

        <div className="p-8">
          {/* Icon + badge */}
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "rgba(212, 168, 67, 0.12)", border: "1px solid rgba(212, 168, 67, 0.3)" }}
            >
              <Mail size={18} style={{ color: "#d4a843" }} />
            </div>
            <div>
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-sans tracking-widest uppercase"
                style={{ background: "rgba(212, 168, 67, 0.1)", color: "#d4a843", border: "1px solid rgba(212, 168, 67, 0.25)" }}
              >
                <Sparkles size={10} /> Free Newsletter
              </div>
            </div>
          </div>

          {/* Headline */}
          <h2
            className="font-display text-3xl tracking-wider mb-2"
            style={{ color: "#f5f0e8", letterSpacing: "0.08em" }}
          >
            IMAGINEER YOUR FUTURE
          </h2>
          <p
            className="font-serif italic text-base mb-1"
            style={{ color: "#d4a843" }}
          >
            "Stay inspired. Stay imagineering."
          </p>
          <p
            className="font-sans text-sm leading-relaxed mb-6"
            style={{ color: "rgba(245, 240, 232, 0.55)" }}
          >
            Join Les LaMotte's inner circle — get exclusive insights on faith, creativity, music, and living the Imagineer life delivered straight to your inbox.
          </p>

          {/* Form states */}
          {status === "success" && (
            <div
              className="rounded-lg p-4 text-center font-sans text-sm"
              style={{ background: "rgba(74, 173, 122, 0.12)", border: "1px solid rgba(74, 173, 122, 0.3)", color: "#4aad7a" }}
            >
              Welcome to the Imagineer family! Check your inbox for a confirmation.
            </div>
          )}

          {status === "duplicate" && (
            <div
              className="rounded-lg p-4 text-center font-sans text-sm"
              style={{ background: "rgba(212, 168, 67, 0.1)", border: "1px solid rgba(212, 168, 67, 0.3)", color: "#d4a843" }}
            >
              You're already on the list — welcome back, Imagineer!
            </div>
          )}

          {(status === "idle" || status === "error") && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="First name (optional)"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg font-sans text-sm outline-none transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#f5f0e8",
                }}
                onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = "rgba(212, 168, 67, 0.5)"; }}
                onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"; }}
              />
              <input
                type="email"
                placeholder="Your email address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg font-sans text-sm outline-none transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#f5f0e8",
                }}
                onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = "rgba(212, 168, 67, 0.5)"; }}
                onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"; }}
              />

              {status === "error" && (
                <p className="font-sans text-xs" style={{ color: "#e57373" }}>
                  Something went wrong. Please try again.
                </p>
              )}

              {/* Marketing consent opt-in */}
              <label className="flex items-start gap-2.5 cursor-pointer" style={{ userSelect: "none" }}>
                <div className="relative shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="sr-only"
                  />
                  <div
                    className="w-4 h-4 rounded transition-all flex items-center justify-center"
                    style={{
                      background: marketingConsent ? "#d4a843" : "transparent",
                      border: `1.5px solid ${marketingConsent ? "#d4a843" : "rgba(212, 168, 67, 0.4)"}`,
                    }}
                    onClick={() => setMarketingConsent(!marketingConsent)}
                  >
                    {marketingConsent && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke="#1a1410" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                </div>
                <span className="font-sans text-xs leading-relaxed" style={{ color: "rgba(245, 240, 232, 0.45)" }}>
                  I agree to receive marketing emails from Les LaMotte, including news about books, music, speaking events, and exclusive offers. I can unsubscribe at any time.
                </span>
              </label>

              <button
                type="submit"
                disabled={subscribe.isPending || !email.trim()}
                className="w-full py-3 rounded-lg font-sans text-sm font-semibold tracking-widest uppercase transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "oklch(0.38 0.12 10)", color: "#fff" }}
                onMouseEnter={(e) => {
                  if (!subscribe.isPending) {
                    (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.44 0.12 10)";
                  }
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.38 0.12 10)";
                }}
              >
                {subscribe.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                      style={{ borderColor: "#fff", borderTopColor: "transparent" }}
                    />
                    Subscribing…
                  </span>
                ) : (
                  "Join the Imagineer List"
                )}
              </button>

              <p
                className="text-center font-sans text-xs"
                style={{ color: "rgba(245, 240, 232, 0.3)" }}
              >
                No spam, ever. Unsubscribe anytime.
              </p>
            </form>
          )}
        </div>

        {/* Bottom gold accent */}
        <div
          className="h-px w-full"
          style={{ background: "linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.2), transparent)" }}
        />
      </div>
    </div>
      <AssistantChatBot
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </>
  );
}
