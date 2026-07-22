import { useAuth } from "@/_core/hooks/useAuth";
import {
  Mail, Mic2, ShoppingBag, Newspaper, Briefcase, Lock,
  ArrowRight, CheckCircle2, AlertCircle, Info,
} from "lucide-react";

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
    path: "/media-kit",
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

function FieldRow({ name, required, note }: { name: string; required: boolean; note: string }) {
  return (
    <tr className="border-b border-white/[0.04]">
      <td className="py-2 pr-4 text-white/80 text-sm font-mono whitespace-nowrap">{name}</td>
      <td className="py-2 pr-4">
        {required
          ? <span className="text-red-400 text-xs font-display uppercase tracking-widest">Required</span>
          : <span className="text-white/25 text-xs">Optional</span>}
      </td>
      <td className="py-2 text-white/40 text-sm">{note}</td>
    </tr>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function FormsGuidePage() {
  const { user, loading } = useAuth();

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
            where submissions go, and how to respond. All forms send email notifications to{" "}
            <span className="text-[#c9a84c] font-mono">Les@LesLaMotte.com</span>.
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
                        <tbody className="px-4">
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
    </div>
  );
}
