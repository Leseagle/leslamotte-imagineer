import { Resend } from "resend";

const RECIPIENT = "les@leslamotte.com";
const FROM = "Les LaMotte Site <notifications@leslamotte.com>";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

// ─── Shared HTML wrapper ─────────────────────────────────────────────────────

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

// ─── Contact form ─────────────────────────────────────────────────────────────

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
}

export async function sendContactNotification(p: ContactEmailPayload): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not set — skipping contact notification");
    return false;
  }

  const body = `
    <p style="margin:0 0 6px;font-size:11px;color:#d4a843;letter-spacing:0.18em;text-transform:uppercase;">Imagineer Your Future Inquiry</p>
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Contact Form Submission</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(p.name))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${p.phone ? row("Phone", safeText(p.phone)) : ""}
      ${row("Subject", safeText(p.subject))}
      ${row("Message", `<div style="white-space:pre-wrap;line-height:1.6;">${safeText(p.message)}</div>`)}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20${encodeURIComponent(p.subject)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(p.name)}
      </a>
    </div>`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: RECIPIENT,
      replyTo: p.email,
      subject: `[Contact] ${p.subject} — from ${p.name}`,
      html: htmlWrapper("New Contact Form Submission", body),
    });
    if (error) { console.error("[Email] Resend contact error:", error); return false; }
    console.log(`[Email] Contact notification sent to ${RECIPIENT}`);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send contact notification:", err);
    return false;
  }
}

// ─── Film Adaptation Inquiry ─────────────────────────────────────────────────

export interface FilmInquiryEmailPayload {
  firstName: string;
  lastName: string;
  company?: string;
  email: string;
  website?: string;
  message?: string;
  productionTypes?: string[];
}

export async function sendFilmInquiryNotification(p: FilmInquiryEmailPayload): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not set — skipping film inquiry notification");
    return false;
  }

  const fullName = `${p.firstName} ${p.lastName}`.trim();

  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Film Adaptation Inquiry</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(fullName))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${p.company ? row("Company", safeText(p.company)) : ""}
      ${p.website ? row("Website", `<a href="${safeText(p.website)}" style="color:#d4a843;text-decoration:none;">${safeText(p.website)}</a>`) : ""}
      ${p.productionTypes?.length ? row("Production Types", safeText(p.productionTypes.join(", "))) : ""}
      ${p.message ? row("Statement of Interest", `<div style="white-space:pre-wrap;line-height:1.6;">${safeText(p.message)}</div>`) : ""}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20Film%20%26%20Television%20Adaptation%20Opportunity%20from%20${encodeURIComponent(fullName)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(fullName)}
      </a>
    </div>`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: RECIPIENT,
      replyTo: p.email,
      subject: `[Film Inquiry] ${fullName}${p.company ? ` — ${p.company}` : ""}`,
      html: htmlWrapper("New Film Adaptation Inquiry", body),
    });
    if (error) { console.error("[Email] Resend film inquiry error:", error); return false; }
    console.log(`[Email] Film inquiry notification sent to ${RECIPIENT}`);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send film inquiry notification:", err);
    return false;
  }
}

// ─── Speaking inquiry ─────────────────────────────────────────────────────────

export interface SpeakingEmailPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  organization?: string;
  eventType?: string;
  eventDate?: string;
  location?: string;
  audienceSize?: string;
  topic?: string;
  budget?: string;
  message?: string;
}

export async function sendSpeakingNotification(p: SpeakingEmailPayload): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not set — skipping speaking notification");
    return false;
  }

  const fullName = `${p.firstName} ${p.lastName}`.trim();

  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Speaking Inquiry</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(fullName))}
      ${row("Email", `<a href="mailto:${p.email}" style="color:#d4a843;text-decoration:none;">${safeText(p.email)}</a>`)}
      ${p.phone ? row("Phone", safeText(p.phone)) : ""}
      ${p.organization ? row("Organization", safeText(p.organization)) : ""}
      ${p.eventType ? row("Event Type", safeText(p.eventType)) : ""}
      ${p.eventDate ? row("Event Date", safeText(p.eventDate)) : ""}
      ${p.location ? row("Location", safeText(p.location)) : ""}
      ${p.audienceSize ? row("Audience Size", safeText(p.audienceSize)) : ""}
      ${p.topic ? row("Requested Topic", safeText(p.topic)) : ""}
      ${p.budget ? row("Budget Range", safeText(p.budget)) : ""}
      ${p.message ? row("Additional Notes", `<div style="white-space:pre-wrap;line-height:1.6;">${safeText(p.message)}</div>`) : ""}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20Speaking%20Inquiry%20from%20${encodeURIComponent(fullName)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(fullName)}
      </a>
    </div>`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: RECIPIENT,
      replyTo: p.email,
      subject: `[Speaking] Inquiry from ${fullName}${p.organization ? ` — ${p.organization}` : ""}`,
      html: htmlWrapper("New Speaking Inquiry", body),
    });
    if (error) { console.error("[Email] Resend speaking error:", error); return false; }
    console.log(`[Email] Speaking notification sent to ${RECIPIENT}`);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send speaking notification:", err);
    return false;
  }
}
// ─── Business Proposal Notification ─────────────────────────────────────────
interface BusinessProposalEmailPayload {
  name: string;
  companyName: string;
  email: string;
  phone: string;
}
export async function sendBusinessProposalNotification(p: BusinessProposalEmailPayload): Promise<boolean> {
  const resend = getResend();
  if (!resend) { console.warn("[Email] Resend not configured — skipping business proposal notification"); return false; }
  const body = `
    <h2 style="margin:0 0 20px;font-size:20px;color:#f5f0e8;letter-spacing:0.06em;">New Business Proposal</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${row("Name", safeText(p.name))}
      ${row("Company", safeText(p.companyName))}
      ${row("Email", '<a href="mailto:' + p.email + '" style="color:#d4a843;text-decoration:none;">' + safeText(p.email) + '</a>')}
      ${row("Phone", safeText(p.phone))}
    </table>
    <div style="margin-top:24px;">
      <a href="mailto:${p.email}?subject=Re:%20Business%20Proposal%20from%20${encodeURIComponent(p.companyName)}"
         style="display:inline-block;padding:10px 24px;background:#611e1e;color:#fff;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase;">
        Reply to ${safeText(p.name)}
      </a>
    </div>`;
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: "Les@LesLaMotte.com",
      replyTo: p.email,
      subject: `[Business Proposal] ${p.name} — ${p.companyName}`,
      html: htmlWrapper("New Business Proposal", body),
    });
    if (error) { console.error("[Email] Resend business proposal error:", error); return false; }
    console.log("[Email] Business proposal notification sent to Les@LesLaMotte.com");
    return true;
  } catch (err) {
    console.error("[Email] Failed to send business proposal notification:", err);
    return false;
  }
}
