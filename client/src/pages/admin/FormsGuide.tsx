import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  Mail, Mic2, ShoppingBag, Newspaper, Briefcase, Lock,
  ArrowRight, CheckCircle2, AlertCircle, Info, Eye, X,
  Monitor, Smartphone, Copy, Check, Pencil, RotateCcw, Save,
} from "lucide-react";

// ── Email preview key map ──────────────────────────────────────────────────
const FORM_PREVIEW_KEYS: Record<string, string> = {
  "Contact Form": "contact",
  "Speaking Inquiry": "speaking",
  "Newsletter Signup": "newsletter",
  "Business Proposal / Media Kit": "business-proposal",
  "Shop Checkout": "shop-order",
  "Private Contacts (Admin Only)": "",   // no email
};

// ── Data ───────────────────────────────────────────────────────────────────
const FORMS = [
  {
    icon: Mail,
    color: "#c9a84c",
    label: "Contact Form",
    path: "/contact",
    audience: "General public — anyone visiting the site",
    purpose:
      "The primary catch-all inquiry form. Visitors use it to ask general questions, request information, or reach out for any reason not covered by a more specific form.",
    fields: [
      { name: "Name", required: true, note: "Full name of the sender" },
      { name: "Email", required: true, note: "Reply-to address" },
      { name: "Subject", required: false, note: "Brief topic summary" },
      { name: "Message", required: true, note: "Minimum 10 characters" },
    ],
    emailTo: "Les@LesLaMotte.com",
    emailSubject: "[Contact] {Subject} — from {Name}",
    notes: [
      "Submissions are saved to the database and also emailed immediately.",
      "The reply-to header is set to the sender's email — just hit Reply in your inbox to respond.",
      "Use this form for media requests, fan mail, general business inquiries, and anything that doesn't fit a specific category.",
    ],
    adminLink: null,
    adminLinkLabel: "",
  },
  {
    icon: Mic2,
    color: "#a78bfa",
    label: "Speaking Inquiry",
    path: "/speaking",
    audience: "Event organizers, conference planners, churches, corporations",
    purpose:
      "Structured booking request for Les as a keynote speaker or workshop facilitator. Captures all the details needed to evaluate and respond to a speaking engagement.",
    fields: [
      { name: "First & Last Name", required: true, note: "" },
      { name: "Email", required: true, note: "" },
      { name: "Phone", required: false, note: "" },
      { name: "Organization", required: false, note: "Company, church, school, etc." },
      { name: "Event Type", required: false, note: "Keynote, workshop, retreat, etc." },
      { name: "Event Date", required: false, note: "" },
      { name: "Location", required: false, note: "City / venue" },
      { name: "Audience Size", required: false, note: "" },
      { name: "Requested Topic", required: false, note: "" },
      { name: "Budget Range", required: false, note: "" },
      { name: "Additional Notes", required: false, note: "" },
    ],
    emailTo: "Les@LesLaMotte.com",
    emailSubject: "[Speaking] Inquiry from {Name} — {Organization}",
    notes: [
      "Submissions are routed through the same contact.submit procedure as the Contact Form but with a pre-filled subject line that includes event details.",
      "The email includes a one-click Reply button pre-addressed to the inquirer.",
      "Respond within 48 hours — the form sets that expectation explicitly.",
      "If the date or budget doesn't work, use the reply to suggest alternatives rather than declining outright.",
    ],
    adminLink: null,
    adminLinkLabel: "",
  },
  {
    icon: Newspaper,
    color: "#34d399",
    label: "Newsletter Signup",
    path: "Footer (every page) + /blog",
    audience: "Fans, readers, supporters — anyone wanting to stay connected",
    purpose:
      "Opt-in subscription to the Imagineer mailing list. Captures email and optional first name. Subscribers are stored in the newsletter_subscribers table and can be managed from the admin Subscribers page.",
    fields: [
      { name: "Email", required: true, note: "" },
      { name: "First Name", required: false, note: "Used for personalized emails" },
    ],
    emailTo: "Les@LesLaMotte.com",
    emailSubject: "[Newsletter] New subscriber: {Email}",
    notes: [
      "A platform notification is sent on every new signup.",
      "Duplicate emails are handled gracefully — re-subscribing reactivates a previously unsubscribed address.",
      "The source field tracks where the signup came from (footer, blog, etc.) for analytics.",
      "Manage and export subscribers from Admin → Newsletter Subscribers.",
      "Use the subscriber list to send campaigns via your preferred email marketing tool (Mailchimp, ConvertKit, etc.).",
    ],
    adminLink: "/admin/subscribers",
    adminLinkLabel: "Manage Subscribers",
  },
  {
    icon: Briefcase,
    color: "#f59e0b",
    label: "Business Proposal / Media Kit",
    path: "/proposals/pzpks2zcujnkljytrf9zl4hm",
    audience: "Business partners, publishers, licensing inquirers, media contacts",
    purpose:
      "Gated inquiry form on the Media Kit page. Intended for serious business contacts who want to explore partnerships, licensing, distribution, or media collaboration with Les.",
    fields: [
      { name: "Full Name", required: true, note: "" },
      { name: "Company Name", required: true, note: "" },
      { name: "Email", required: true, note: "" },
      { name: "Phone", required: true, note: "" },
    ],
    emailTo: "Les@LesLaMotte.com",
    emailSubject: "[Business Proposal] {Name} — {Company}",
    notes: [
      "Submissions are saved to the database for follow-up tracking.",
      "The form is intentionally brief — it's a door-opener, not a full RFP.",
      "After receiving a submission, review the Media Kit admin page for the full record and respond with a personalized follow-up.",
      "Consider this the highest-priority form — these are warm leads from people who sought out the Media Kit specifically.",
      "Share the secret intake URL with prospects: leslamotte.com/proposals/pzpks2zcujnkljytrf9zl4hm",
    ],
    adminLink: "/admin/media-kit",
    adminLinkLabel: "View Proposals",
  },
  {
    icon: ShoppingBag,
    color: "#60a5fa",
    label: "Shop Checkout",
    path: "/shop",
    audience: "Customers purchasing books, music, or merchandise",
    purpose:
      "Stripe-powered checkout flow. Customers enter their shipping and payment information to complete a purchase. A receipt is automatically emailed to the buyer by Stripe.",
    fields: [
      { name: "Name", required: true, note: "Billing name" },
      { name: "Email", required: true, note: "Receipt destination" },
      { name: "Shipping Address", required: true, note: "" },
      { name: "Card Details", required: true, note: "Handled securely by Stripe" },
    ],
    emailTo: "Buyer (via Stripe)",
    emailSubject: "Order confirmation from Les LaMotte",
    notes: [
      "Payment processing is handled entirely by Stripe — card data never touches the server.",
      "Order receipts are sent automatically by Stripe to the buyer's email.",
      "Fulfilled orders appear in your Stripe dashboard under Payments.",
      "For refunds or order issues, use the Stripe dashboard directly.",
      "No separate notification email is currently sent to Les on each order — manage orders via the Stripe dashboard.",
    ],
    adminLink: null,
    adminLinkLabel: "",
  },
  {
    icon: Lock,
    color: "#f87171",
    label: "Private Contacts (Admin Only)",
    path: "/admin/private-contacts",
    audience: "Admin only — not visible to the public",
    purpose:
      "Internal CRM for tracking important contacts, relationships, and follow-up tasks. Not a public-facing form — records are added manually by the admin.",
    fields: [
      { name: "Name, Email, Website, Company", required: false, note: "Basic identity" },
      { name: "Country of Origin", required: false, note: "" },
      { name: "Content / Notes", required: false, note: "Free-form notes" },
      { name: "Content Options 1 & 2", required: false, note: "Opportunity categories" },
      { name: "Where I Stand", required: false, note: "Your current position or sentiment" },
      { name: "My Action Required", required: false, note: "Next step you need to take" },
      { name: "Cost", required: false, note: "Associated cost or value" },
      { name: "Last Contact / Respond By / Date Engaged", required: false, note: "Date tracking with color coding" },
    ],
    emailTo: "None — internal only",
    emailSubject: "N/A",
    notes: [
      "Color-coded date dots: green = contacted within 14 days, amber = 15–30 days, red = over 30 days.",
      "Export to CSV at any time for use in spreadsheets or other tools.",
      "This data is private and encrypted in the database — it is never shown to public users.",
      "Use this to track media contacts, potential partners, speaking leads, and VIP relationships.",
    ],
    adminLink: "/admin/private-contacts",
    adminLinkLabel: "Open Private Contacts",
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function Tag({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono"
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
    >
      {children}
    </span>
  );
}

// ── Email Preview Modal ────────────────────────────────────────────────────
interface PreviewModalProps {
  previewKey: string;
  formLabel: string;
  formColor: string;
  onClose: () => void;
}

function EmailPreviewModal({ previewKey, formLabel, formColor, onClose }: PreviewModalProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [resetStatus, setResetStatus] = useState<"idle" | "resetting" | "done">("idle");
  const utils = trpc.useUtils();

  const sendTest = trpc.emailPreview.sendTest.useMutation({
    onMutate: () => { setTestStatus("sending"); setTestMessage(""); },
    onSuccess: (result) => {
      if (result.success) {
        setTestStatus("sent");
        setTestMessage(result.message);
        setTimeout(() => setTestStatus("idle"), 6000);
      } else {
        setTestStatus("error");
        setTestMessage(result.message);
      }
    },
    onError: (err) => {
      setTestStatus("error");
      setTestMessage(err.message || "Unknown error");
    },
  });

  const { data, isLoading, error } = trpc.emailPreview.getOne.useQuery(
    { key: previewKey },
    { enabled: !!previewKey }
  );

  const { data: savedTemplate } = trpc.emailPreview.getTemplate.useQuery(
    { key: previewKey },
    { enabled: !!previewKey }
  );

  const saveTemplate = trpc.emailPreview.saveTemplate.useMutation({
    onMutate: () => setSaveStatus("saving"),
    onSuccess: () => {
      setSaveStatus("saved");
      utils.emailPreview.getOne.invalidate({ key: previewKey });
      utils.emailPreview.getTemplate.invalidate({ key: previewKey });
      setTimeout(() => setSaveStatus("idle"), 3000);
    },
    onError: () => setSaveStatus("error"),
  });

  const resetTemplate = trpc.emailPreview.resetTemplate.useMutation({
    onMutate: () => setResetStatus("resetting"),
    onSuccess: () => {
      setResetStatus("done");
      utils.emailPreview.getOne.invalidate({ key: previewKey });
      utils.emailPreview.getTemplate.invalidate({ key: previewKey });
      setEditMode(false);
      setTimeout(() => setResetStatus("idle"), 2000);
    },
  });

  const openEdit = () => {
    setEditSubject(savedTemplate?.subject ?? data?.subject ?? "");
    setEditBody(savedTemplate?.bodyOverride ?? "");
    setEditMode(true);
  };

  const copyHtml = () => {
    if (data?.html) {
      navigator.clipboard.writeText(data.html).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden"
        style={{ background: "#111", border: `1px solid ${formColor}30` }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: `1px solid ${formColor}20`, background: `${formColor}08` }}
        >
          <div>
            <div className="text-xs font-display uppercase tracking-[0.2em] mb-0.5" style={{ color: formColor }}>
              Email Preview
            </div>
            <h3 className="text-white font-display text-lg uppercase tracking-widest">{formLabel}</h3>
          </div>
          <div className="flex items-center gap-2">
            {/* Viewport toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-white/10 p-1">
              <button
                onClick={() => setViewport("desktop")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all ${
                  viewport === "desktop" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
                }`}
              >
                <Monitor size={12} /> Desktop
              </button>
              <button
                onClick={() => setViewport("mobile")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all ${
                  viewport === "mobile" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
                }`}
              >
                <Smartphone size={12} /> Mobile
              </button>
            </div>
            {/* Edit Template */}
            <button
              onClick={() => editMode ? setEditMode(false) : openEdit()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-display uppercase tracking-widest transition-all"
              style={{
                borderColor: editMode ? `${formColor}60` : "rgba(255,255,255,0.1)",
                color: editMode ? formColor : "rgba(255,255,255,0.5)",
                background: editMode ? `${formColor}15` : "transparent",
              }}
            >
              <Pencil size={12} /> {editMode ? "Close Editor" : "Edit Template"}
            </button>
            {/* Send Test Email */}
            <button
              onClick={() => sendTest.mutate({ key: previewKey })}
              disabled={!data || testStatus === "sending"}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-display uppercase tracking-widest transition-all disabled:opacity-40"
              style={{
                borderColor: testStatus === "sent" ? "#34d39940" : testStatus === "error" ? "#f8717140" : `${formColor}40`,
                color: testStatus === "sent" ? "#34d399" : testStatus === "error" ? "#f87171" : formColor,
                background: testStatus === "sent" ? "#34d39910" : testStatus === "error" ? "#f8717110" : `${formColor}10`,
              }}
            >
              {testStatus === "sending" ? (
                <><span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" /> Sending…</>
              ) : testStatus === "sent" ? (
                <><Check size={12} /> Sent!
                </>
              ) : testStatus === "error" ? (
                <><AlertCircle size={12} /> Failed</>
              ) : (
                <><Mail size={12} /> Send Test
                </>
              )}
            </button>
            {/* Copy HTML */}
            <button
              onClick={copyHtml}
              disabled={!data}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-xs text-white/60 hover:text-white hover:border-white/20 transition-all disabled:opacity-30"
            >
              {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
              {copied ? "Copied!" : "Copy HTML"}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Email metadata strip */}
        {data && (
          <div className="flex flex-wrap gap-x-6 gap-y-1 px-5 py-3 shrink-0 bg-white/[0.02]" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/30 font-display uppercase tracking-widest">From</span>
              <span className="text-white/60 font-mono" dangerouslySetInnerHTML={{ __html: data.from }} />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/30 font-display uppercase tracking-widest">To</span>
              <span className="font-mono" style={{ color: formColor }}>{data.to}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/30 font-display uppercase tracking-widest">Subject</span>
              <span className="text-white/70 font-mono">{data.subject}</span>
            </div>
          </div>
        )}

        {/* Edit Template Panel */}
        {editMode && (
          <div className="shrink-0 border-b border-white/10 bg-[#0e0e0e] px-5 py-5 space-y-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-display uppercase tracking-[0.2em]" style={{ color: formColor }}>Edit Template</span>
              <div className="flex items-center gap-2">
                {savedTemplate && (
                  <button
                    onClick={() => resetTemplate.mutate({ key: previewKey })}
                    disabled={resetStatus === "resetting"}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition-all disabled:opacity-40"
                  >
                    <RotateCcw size={11} />
                    {resetStatus === "resetting" ? "Resetting…" : resetStatus === "done" ? "Reset!" : "Reset to Default"}
                  </button>
                )}
                <button
                  onClick={() => saveTemplate.mutate({ key: previewKey, subject: editSubject || null, bodyOverride: editBody || null })}
                  disabled={saveStatus === "saving"}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display uppercase tracking-widest transition-all disabled:opacity-40"
                  style={{
                    background: saveStatus === "saved" ? "#34d39920" : `${formColor}20`,
                    color: saveStatus === "saved" ? "#34d399" : formColor,
                    border: `1px solid ${saveStatus === "saved" ? "#34d39940" : `${formColor}40`}`,
                  }}
                >
                  {saveStatus === "saving" ? (
                    <><span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" /> Saving…</>
                  ) : saveStatus === "saved" ? (
                    <><Check size={11} /> Saved!</>
                  ) : (
                    <><Save size={11} /> Save Changes</>
                  )}
                </button>
              </div>
            </div>
            {/* Subject editor */}
            <div>
              <label className="block text-xs text-white/40 mb-1.5 font-display uppercase tracking-widest">Subject Line</label>
              <input
                type="text"
                value={editSubject}
                onChange={e => setEditSubject(e.target.value)}
                placeholder="e.g. [Contact] {Subject} — from {Name}"
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder:text-white/20 focus:outline-none focus:border-white/25"
              />
            </div>
            {/* Body override editor */}
            <div>
              <label className="block text-xs text-white/40 mb-1.5 font-display uppercase tracking-widest">
                Body HTML Override
                <span className="ml-2 text-white/20 normal-case tracking-normal font-sans">(replaces the default body — leave blank to keep default)</span>
              </label>
              <textarea
                value={editBody}
                onChange={e => setEditBody(e.target.value)}
                placeholder="Paste custom HTML body here, or leave blank to use the default template…"
                rows={8}
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder:text-white/20 focus:outline-none focus:border-white/25 resize-y"
              />
              <p className="mt-1 text-xs text-white/20">Tip: Copy the HTML from the preview using the Copy HTML button, paste it here, then edit freely.</p>
            </div>
          </div>
        )}

        {/* Preview area */}
        <div className="flex-1 overflow-auto bg-[#1a1a1a] flex items-start justify-center py-6 px-4">
          {isLoading && (
            <div className="flex items-center justify-center h-40">
              <div className="text-white/30 text-sm animate-pulse font-display uppercase tracking-widest">Loading preview…</div>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-40">
              <div className="text-red-400 text-sm">Failed to load preview. Please try again.</div>
            </div>
          )}
          {data && (
            <div
              className="transition-all duration-300"
              style={{ width: viewport === "desktop" ? "100%" : "375px", maxWidth: "100%" }}
            >
              <iframe
                srcDoc={data.html}
                title={`Email preview: ${formLabel}`}
                className="w-full rounded-xl border border-white/10"
                style={{ height: "600px", background: "#0f0c09" }}
                sandbox="allow-same-origin"
              />
            </div>
          )}
        </div>

        {/* Status bar + sample data notice */}
        <div className="px-5 py-3 shrink-0 bg-white/[0.01] space-y-1" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          {testStatus === "sent" && (
            <p className="text-green-400 text-xs text-center font-mono">{testMessage}</p>
          )}
          {testStatus === "error" && (
            <p className="text-red-400 text-xs text-center font-mono">{testMessage}</p>
          )}
          <p className="text-white/25 text-xs text-center">
            Rendered with sample data — the actual email will contain the real submission details.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function FormsGuidePage() {
  const { user, loading } = useAuth();
  const [previewForm, setPreviewForm] = useState<{ key: string; label: string; color: string } | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white/40 font-display uppercase tracking-widest text-sm animate-pulse">Loading…</div>
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-white font-display text-xl uppercase tracking-widest mb-2">Access Denied</h1>
          <p className="text-white/40 text-sm">Administrator access required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-20 pb-24 px-4">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <Info size={14} className="text-[#c9a84c]" />
            <span className="text-[#c9a84c] text-xs font-display uppercase tracking-[0.25em]">Admin · Reference</span>
          </div>
          <h1 className="text-white font-display text-4xl uppercase tracking-widest mb-3">Forms Guide</h1>
          <p className="text-white/50 text-base leading-relaxed max-w-2xl">
            A complete reference for every contact form on the site — who it's for, what it collects,
            where submissions go, and how to respond. Click{" "}
            <span className="text-[#c9a84c]">Preview Email</span> on any card to see the exact email that gets sent.
          </p>
        </div>

        {/* ── Quick index ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-12">
          {FORMS.map((f) => {
            const Icon = f.icon;
            return (
              <a
                key={f.label}
                href={`#form-${f.label.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/10 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.04] transition-all group"
              >
                <Icon size={14} style={{ color: f.color, flexShrink: 0 }} />
                <span className="text-white/70 group-hover:text-white text-sm transition-colors truncate">{f.label}</span>
              </a>
            );
          })}
        </div>

        {/* ── Form cards ───────────────────────────────────────────────────── */}
        <div className="space-y-10">
          {FORMS.map((form) => {
            const Icon = form.icon;
            const anchor = `form-${form.label.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`;
            const previewKey = FORM_PREVIEW_KEYS[form.label] ?? "";
            return (
              <section
                key={form.label}
                id={anchor}
                className="rounded-2xl border border-white/10 overflow-hidden scroll-mt-24"
              >
                {/* Card header */}
                <div
                  className="flex items-center gap-4 px-6 py-5"
                  style={{ background: `${form.color}0d`, borderBottom: `1px solid ${form.color}25` }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${form.color}18`, border: `1px solid ${form.color}35` }}
                  >
                    <Icon size={18} style={{ color: form.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white font-display text-xl uppercase tracking-widest leading-tight">{form.label}</h2>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <Tag color={form.color}>{form.path}</Tag>
                      {form.adminLink && (
                        <a
                          href={form.adminLink}
                          className="inline-flex items-center gap-1 text-xs transition-colors"
                          style={{ color: form.color }}
                          onClick={e => {
                            e.preventDefault();
                            window.history.pushState({}, "", form.adminLink!);
                            window.dispatchEvent(new PopStateEvent("popstate"));
                          }}
                        >
                          {form.adminLinkLabel} <ArrowRight size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                  {/* Preview email button */}
                  {previewKey && (
                    <button
                      onClick={() => setPreviewForm({ key: previewKey, label: form.label, color: form.color })}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-display uppercase tracking-widest transition-all shrink-0"
                      style={{
                        borderColor: `${form.color}40`,
                        color: form.color,
                        background: `${form.color}10`,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = `${form.color}20`)}
                      onMouseLeave={e => (e.currentTarget.style.background = `${form.color}10`)}
                    >
                      <Eye size={13} /> Preview Email
                    </button>
                  )}
                </div>

                <div className="px-6 py-6 space-y-6 bg-white/[0.01]">

                  {/* Audience + Purpose */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-display uppercase tracking-[0.2em] mb-1.5" style={{ color: form.color }}>
                        Intended Audience
                      </div>
                      <p className="text-white/70 text-sm leading-relaxed">{form.audience}</p>
                    </div>
                    <div>
                      <div className="text-xs font-display uppercase tracking-[0.2em] mb-1.5" style={{ color: form.color }}>
                        Purpose
                      </div>
                      <p className="text-white/70 text-sm leading-relaxed">{form.purpose}</p>
                    </div>
                  </div>

                  {/* Fields table */}
                  <div>
                    <div className="text-xs font-display uppercase tracking-[0.2em] mb-3" style={{ color: form.color }}>
                      Fields
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                            <th className="px-4 py-2 text-left text-xs font-display uppercase tracking-widest text-white/30">Field</th>
                            <th className="px-4 py-2 text-left text-xs font-display uppercase tracking-widest text-white/30">Required</th>
                            <th className="px-4 py-2 text-left text-xs font-display uppercase tracking-widest text-white/30">Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {form.fields.map((field) => (
                            <tr key={field.name} className="border-b border-white/[0.04] last:border-0">
                              <td className="px-4 py-2 text-white/80 text-sm font-mono whitespace-nowrap">{field.name}</td>
                              <td className="px-4 py-2">
                                {field.required
                                  ? <span className="flex items-center gap-1 text-red-400 text-xs"><CheckCircle2 size={11} /> Required</span>
                                  : <span className="text-white/25 text-xs">Optional</span>}
                              </td>
                              <td className="px-4 py-2 text-white/40 text-sm">{field.note || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Email delivery */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-white/[0.06] px-4 py-3 bg-white/[0.02]">
                      <div className="text-xs font-display uppercase tracking-[0.2em] text-white/30 mb-1">Email Sent To</div>
                      <p className="text-sm font-mono" style={{ color: form.color }}>{form.emailTo}</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] px-4 py-3 bg-white/[0.02]">
                      <div className="text-xs font-display uppercase tracking-[0.2em] text-white/30 mb-1">Subject Line</div>
                      <p className="text-sm font-mono text-white/60 break-all">{form.emailSubject}</p>
                    </div>
                  </div>

                  {/* Usage notes */}
                  <div>
                    <div className="text-xs font-display uppercase tracking-[0.2em] mb-3" style={{ color: form.color }}>
                      How to Use
                    </div>
                    <ul className="space-y-2">
                      {form.notes.map((note, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-white/60 leading-relaxed">
                          <AlertCircle size={13} className="shrink-0 mt-0.5" style={{ color: form.color, opacity: 0.7 }} />
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>
              </section>
            );
          })}
        </div>

        {/* ── Footer note ──────────────────────────────────────────────────── */}
        <div className="mt-12 rounded-2xl border border-[#c9a84c]/20 bg-[#c9a84c]/5 px-6 py-5">
          <div className="flex items-start gap-3">
            <Info size={16} className="text-[#c9a84c] shrink-0 mt-0.5" />
            <div>
              <p className="text-white/70 text-sm leading-relaxed">
                <span className="text-white font-medium">All form submissions</span> that send email use{" "}
                <span className="text-[#c9a84c] font-mono">Resend</span> as the delivery service.
                If emails stop arriving, check that the <span className="text-[#c9a84c] font-mono">RESEND_API_KEY</span> secret
                is set correctly in the project settings. The sending domain is{" "}
                <span className="text-[#c9a84c] font-mono">notifications@leslamotte.com</span> — ensure
                this domain is verified in your Resend dashboard.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* ── Email Preview Modal ─────────────────────────────────────────────── */}
      {previewForm && (
        <EmailPreviewModal
          previewKey={previewForm.key}
          formLabel={previewForm.label}
          formColor={previewForm.color}
          onClose={() => setPreviewForm(null)}
        />
      )}
    </div>
  );
}
