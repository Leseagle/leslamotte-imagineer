/**
 * emailPreview.ts
 * Pure HTML-rendering functions for each email template, using sample data.
 * These are used by the admin Forms Guide to preview what each email looks like.
 * Also exports sendTestEmail() which delivers the sample via Resend.
 */
import { Resend } from "resend";

const RECIPIENT = "Les@LesLaMotte.com";
const FROM = "Les LaMotte Site <notifications@leslamotte.com>";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM_DISPLAY = "Les LaMotte Site &lt;notifications@leslamotte.com&gt;";
const RECIPIENT_DISPLAY = "Les@LesLaMotte.com";

// ─── Shared helpers (duplicated from email.ts to keep this file standalone) ──

function htmlWrapper(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#0f0c09;font-family:'Helvetica Neue',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0c09;padding:32px 16px;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#1a1410;border:1px solid rgba(212,168,67,0.3);border-radius:12px;overflow:hidden;">
      <tr><td style="height:4px;background:linear-gradient(90deg,transparent,#d4a843,transparent);"></td></tr>
      <tr><td style="padding:28px 32px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="width:44px;">
            <div style="width:40px;height:40px;border-radius:50%;border:1.5px solid #d4a843;background:rgba(212,168,67,0.1);text-align:center;line-height:40px;font-size:16px;color:#d4a843;">&#9711;</div>
          </td>
          <td style="padding-left:12px;">
            <div style="font-size:15px;font-weight:700;color:#f5f0e8;letter-spacing:0.08em;text-transform:uppercase;">LES LAMOTTE</div>
            <div style="font-size:11px;color:#d4a843;letter-spacing:0.14em;">IMAGINEER</div>
          </td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:28px 32px;">${body}</td></tr>
      <tr><td style="padding:16px 32px 24px;border-top:1px solid rgba(255,255,255,0.06);">
        <p style="margin:0;font-size:11px;color:rgba(245,240,232,0.3);text-align:center;">
          Sent from your website &mdash; <a href="https://leslamotte.com" style="color:#d4a843;text-decoration:none;">leslamotte.com</a>
        </p>
      </td></tr>
      <tr><td style="height:1px;background:linear-gradient(90deg,transparent,rgba(212,168,67,0.2),transparent);"></td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function row(label: string, value: string): string {
  if (!value) return "";
  return `
    <tr><td style="padding:4px 0 2px;font-size:11px;color:#d4a843;letter-spacing:0.1em;text-transform:uppercase;">${label}</td></tr>
    <tr><td style="padding:0 0 14px;font-size:14px;color:#f5f0e8;border-bottom:1px solid rgba(255,255,255,0.06);">${value}</td></tr>`;
}

function safeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ─── Preview types ────────────────────────────────────────────────────────────

export type EmailPreviewKey =
  | "contact"
  | "speaking"
  | "newsletter"
  | "business-proposal"
  | "shop-order";

export interface EmailPreview {
  key: EmailPreviewKey;
  subject: string;
  from: string;
  to: string;
  html: string;
}

// ─── Contact form preview ─────────────────────────────────────────────────────

function previewContact(): EmailPreview {
  const p = {
    name: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    phone: "(312) 555-0192",
    subject: "Speaking Opportunity — Women's Leadership Summit",
    message:
      "Hi Les,\n\nI came across your work and was deeply moved by your message. We are organizing a Women's Leadership Summit in Chicago this October and would love to have you as our keynote speaker.\n\nPlease let me know if you'd be available to connect.",
  };
  const body = `
    <p style="margin:0 0 6px;font-size:11px;color:#d4a843;letter-spacing:0.18em;text-transform:uppercase;">Imagineer Your Future Inquiry</p>
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Contact Form Submission</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(p.name))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${row("Phone", safeText(p.phone))}
      ${row("Subject", safeText(p.subject))}
      ${row("Message", `<div style="white-space:pre-wrap;line-height:1.6;">${safeText(p.message)}</div>`)}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20${encodeURIComponent(p.subject)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(p.name)}
      </a>
    </div>`;
  return {
    key: "contact",
    subject: `[Contact] ${p.subject} — from ${p.name}`,
    from: FROM_DISPLAY,
    to: RECIPIENT_DISPLAY,
    html: htmlWrapper("New Contact Form Submission", body),
  };
}

// ─── Speaking inquiry preview ─────────────────────────────────────────────────

function previewSpeaking(): EmailPreview {
  const p = {
    firstName: "Michael",
    lastName: "Torres",
    email: "m.torres@faithforward.org",
    phone: "(615) 555-0847",
    organization: "Faith Forward Ministries",
    eventType: "Annual Conference Keynote",
    eventDate: "October 18, 2025",
    location: "Nashville, TN — Bridgestone Arena",
    audienceSize: "3,500 – 4,000",
    topic: "Imagineering Your Future — Faith, Creativity & Purpose",
    budget: "$10,000 – $15,000",
    message: "We have followed Les's work for years and believe his message is exactly what our congregation needs to hear this fall. Please let us know your availability.",
  };
  const fullName = `${p.firstName} ${p.lastName}`;
  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Speaking Inquiry</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(fullName))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${row("Phone", safeText(p.phone))}
      ${row("Organization", safeText(p.organization))}
      ${row("Event Type", safeText(p.eventType))}
      ${row("Event Date", safeText(p.eventDate))}
      ${row("Location", safeText(p.location))}
      ${row("Audience Size", safeText(p.audienceSize))}
      ${row("Requested Topic", safeText(p.topic))}
      ${row("Budget Range", safeText(p.budget))}
      ${row("Additional Notes", `<div style="white-space:pre-wrap;line-height:1.6;">${safeText(p.message)}</div>`)}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20Speaking%20Inquiry%20from%20${encodeURIComponent(fullName)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(fullName)}
      </a>
    </div>`;
  return {
    key: "speaking",
    subject: `[Speaking] Inquiry from ${fullName} — ${p.organization}`,
    from: FROM_DISPLAY,
    to: RECIPIENT_DISPLAY,
    html: htmlWrapper("New Speaking Inquiry", body),
  };
}

// ─── Newsletter subscriber preview ────────────────────────────────────────────

function previewNewsletter(): EmailPreview {
  const p = {
    email: "jennifer.hayes@gmail.com",
    firstName: "Jennifer",
    source: "footer",
  };
  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Newsletter Subscriber</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${row("First Name", safeText(p.firstName))}
      ${row("Source", safeText(p.source))}
    </table>`;
  return {
    key: "newsletter",
    subject: `[Newsletter] New subscriber: ${p.email}`,
    from: FROM_DISPLAY,
    to: RECIPIENT_DISPLAY,
    html: htmlWrapper("New Newsletter Subscriber", body),
  };
}

// ─── Business proposal preview ────────────────────────────────────────────────

function previewBusinessProposal(): EmailPreview {
  const p = {
    name: "David Park",
    companyName: "Elevate Media Group",
    email: "d.park@elevatemedia.com",
    phone: "(212) 555-0374",
  };
  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Business Proposal</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(p.name))}
      ${row("Company", safeText(p.companyName))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${row("Phone", safeText(p.phone))}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20Business%20Proposal%20from%20${encodeURIComponent(p.companyName)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(p.name)}
      </a>
    </div>`;
  return {
    key: "business-proposal",
    subject: `[Business Proposal] ${p.name} — ${p.companyName}`,
    from: FROM_DISPLAY,
    to: RECIPIENT_DISPLAY,
    html: htmlWrapper("New Business Proposal", body),
  };
}

// ─── Shop order preview ───────────────────────────────────────────────────────

function previewShopOrder(): EmailPreview {
  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">Order Confirmation</h2>
    <p style="margin:0 0 20px;font-size:14px;color:#f5f0e8;line-height:1.6;">
      Thank you for your purchase! Your order has been received and is being processed.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Customer", "Amanda Rivera")}
      ${row("Email", '<a href="mailto:amanda.rivera@example.com" style="color:#d4a843;text-decoration:none;">amanda.rivera@example.com</a>')}
      ${row("Order #", "ORD-2025-004821")}
      ${row("Item", "Imagineer Your Future — Signed Hardcover")}
      ${row("Amount", "$24.99")}
      ${row("Shipping To", "1842 Maple Drive, Austin, TX 78701")}
    </table>
    <p style="margin:20px 0 0;font-size:12px;color:rgba(245,240,232,0.4);line-height:1.6;">
      This receipt is sent automatically by Stripe to the buyer's email address.
      Manage orders and issue refunds from your <a href="https://dashboard.stripe.com" style="color:#d4a843;text-decoration:none;">Stripe dashboard</a>.
    </p>`;
  return {
    key: "shop-order",
    subject: "Order confirmation — Les LaMotte Shop",
    from: FROM_DISPLAY,
    to: "Customer (via Stripe)",
    html: htmlWrapper("Order Confirmation", body),
  };
}

// ─── Send test email ─────────────────────────────────────────────────────────

export async function sendTestEmail(
  key: EmailPreviewKey,
  overrides?: { subject?: string | null; bodyOverride?: string | null }
): Promise<{ success: boolean; message: string }> {
  const resend = getResend();
  if (!resend) {
    return { success: false, message: "RESEND_API_KEY is not configured. Add it in Admin → Settings → Secrets." };
  }
  const preview = getEmailPreview(key, overrides);
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: RECIPIENT,
      subject: `[TEST] ${preview.subject}`,
      html: preview.html,
    });
    if (error) {
      console.error("[EmailPreview] Resend test error:", error);
      return { success: false, message: `Resend error: ${error.message}` };
    }
    console.log(`[EmailPreview] Test email sent for key=${key} to ${RECIPIENT}`);
    return { success: true, message: `Test email sent to ${RECIPIENT}` };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[EmailPreview] Failed to send test email:", err);
    return { success: false, message: `Failed to send: ${msg}` };
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function getEmailPreview(
  key: EmailPreviewKey,
  overrides?: { subject?: string | null; bodyOverride?: string | null }
): EmailPreview {
  let preview: EmailPreview;
  switch (key) {
    case "contact":          preview = previewContact(); break;
    case "speaking":         preview = previewSpeaking(); break;
    case "newsletter":       preview = previewNewsletter(); break;
    case "business-proposal":preview = previewBusinessProposal(); break;
    case "shop-order":       preview = previewShopOrder(); break;
    default:                 throw new Error(`Unknown email preview key: ${key}`);
  }
  if (overrides?.subject) preview = { ...preview, subject: overrides.subject };
  if (overrides?.bodyOverride) {
    // Replace the inner body content while keeping the shared HTML wrapper
    preview = { ...preview, html: htmlWrapper(preview.subject, overrides.bodyOverride) };
  }
  return preview;
}

export function getAllEmailPreviews(): EmailPreview[] {
  return [
    previewContact(),
    previewSpeaking(),
    previewNewsletter(),
    previewBusinessProposal(),
    previewShopOrder(),
  ];
}
