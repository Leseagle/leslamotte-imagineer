import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";

const LAST_UPDATED = "March 17, 2026";
const EFFECTIVE_DATE = "January 1, 2025";
const OWNER_NAME = "Les LaMotte / Create Design Publish LLC";
const CONTACT_EMAIL = "les@leslamotte.com";

const SECTIONS = [
  {
    title: "Introduction",
    content: `${OWNER_NAME} ("we," "us," or "our") operates LesLaMotte.com (the "Site"). This Privacy Policy explains what personal information we collect when you visit or interact with the Site, how we use that information, and the choices you have regarding your data. By using the Site, you agree to the practices described in this policy.`,
  },
  {
    title: "Information We Collect",
    content: `We collect information in two ways: information you provide directly to us, and information collected automatically as you navigate the Site.

Information You Provide: When you submit a contact form, speaking inquiry, film-adaptation inquiry, or newsletter sign-up, we collect the information you enter — which may include your name, email address, company name, website URL, and the content of your message.

Information Collected Automatically: When you visit the Site, our servers and third-party analytics tools may automatically record standard log data such as your IP address, browser type, operating system, referring URL, pages visited, and the date and time of your visit.`,
  },
  {
    title: "Cookies and Tracking Technologies",
    content: `The Site uses session cookies to maintain your login state if you create a member account. We may also use analytics cookies to measure traffic and usage patterns. You can instruct your browser to refuse all cookies or to alert you when cookies are being sent; however, some features of the Site may not function properly without cookies.`,
  },
  {
    title: "How We Use Your Information",
    content: `We use the information we collect to:

• Respond to your inquiries, booking requests, and messages.
• Send newsletters and promotional emails to subscribers who have opted in.
• Process and fulfill purchases made through the Site.
• Improve the Site's content, design, and functionality.
• Comply with applicable legal obligations.
• Detect and prevent fraudulent or unauthorized activity.

We will not sell, rent, or share your personal information with third parties for their own marketing purposes without your explicit consent.`,
  },
  {
    title: "Third-Party Services",
    content: `The Site integrates with the following third-party services, each governed by its own privacy policy: Stripe (payment processing), Resend (transactional email delivery), Amazon Associates (book purchase links), HeyZine (flip-book previews), and Manus Platform (hosting, analytics, and OAuth authentication). When you click an external link, you leave the Site and are subject to the privacy practices of the destination site.`,
  },
  {
    title: "Data Retention",
    content: `We retain personal information for as long as necessary to fulfill the purposes described in this policy, or as required by law. Contact and inquiry submissions are retained for a minimum of two years for business-record purposes. Newsletter subscriber records are retained until you unsubscribe. You may request deletion of your data at any time by contacting us at ${CONTACT_EMAIL}.`,
  },
  {
    title: "Security",
    content: `We implement industry-standard security measures — including encrypted HTTPS transmission, hashed session tokens, and access-controlled databases — to protect your personal information. However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.`,
  },
  {
    title: "Children's Privacy",
    content: `The Site is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe we have inadvertently collected such information, please contact us immediately and we will promptly delete it.`,
  },
  {
    title: "Your Rights",
    content: `Depending on your jurisdiction, you may have the right to access, correct, or delete the personal information we hold about you, to object to or restrict certain processing, and to data portability. To exercise any of these rights, please contact us at ${CONTACT_EMAIL}.

If you are a resident of the European Economic Area (EEA) or the United Kingdom, you also have the right to lodge a complaint with your local data protection authority. If you are a California resident, you have rights under the California Consumer Privacy Act (CCPA), including the right to know what personal information is collected and the right to opt out of the sale of personal information (we do not sell personal information).`,
  },
  {
    title: "Changes to This Policy",
    content: `We may update this Privacy Policy from time to time. When we do, we will revise the "Last Updated" date at the top of this page. Your continued use of the Site after any changes constitutes your acceptance of the revised policy.`,
  },
  {
    title: "Contact Us",
    content: `If you have questions or concerns about this Privacy Policy, please contact us at:

${OWNER_NAME}
LesLaMotte.com
Email: ${CONTACT_EMAIL}`,
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      <Helmet>
        <title>Privacy Policy — Les LaMotte</title>
        <meta name="description" content="Privacy Policy for LesLaMotte.com — how we collect, use, and protect your personal information." />
      </Helmet>
      {/* Header */}
      <section
        className="py-16 text-center relative overflow-hidden"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.04) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Legal</span>
          <h1 className="font-display mb-4" style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)", color: "var(--color-foreground)" }}>
            PRIVACY POLICY
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
            Effective Date: {EFFECTIVE_DATE} &nbsp;·&nbsp; Last Updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 pb-24">
        <div className="container max-w-3xl">
          <div
            className="p-6 rounded-lg mb-10"
            style={{ background: "oklch(0.82 0.1 75 / 0.06)", border: "1px solid oklch(0.82 0.1 75 / 0.2)" }}
          >
            <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-foreground)" }}>
              Les LaMotte ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website and use our services. Please read this policy carefully.
            </p>
          </div>

          <div className="space-y-10">
            {SECTIONS.map((section, i) => (
              <div key={section.title}>
                <h2
                  className="font-display text-2xl mb-4"
                  style={{ color: "var(--color-foreground)" }}
                >
                  <span style={{ color: "var(--color-gold)" }}>{String(i + 1).padStart(2, "0")}. </span>
                  {section.title.toUpperCase()}
                </h2>
                <div className="gold-line mb-5" style={{ width: "40px" }} />
                <div
                  className="font-sans text-sm leading-relaxed whitespace-pre-line"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-8 border-t flex flex-col sm:flex-row gap-4" style={{ borderColor: "var(--color-border)" }}>
            <Link href="/terms" className="btn-outline-gold">
              Terms of Service
            </Link>
            <NavLink href="/contact" className="btn-outline-gold">
              Contact Us
            </NavLink>
          </div>
        </div>
      </section>
    </div>
  );
}
