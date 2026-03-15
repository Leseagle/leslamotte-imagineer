import { Link } from "wouter";

const SECTIONS = [
  {
    title: "Information We Collect",
    content: `We collect information you provide directly to us when you use our website. This includes:

• Contact form submissions: your name, email address, subject, and message content.
• Account registration: if you create a members account, we collect your name and email address.
• Usage data: we may collect information about how you interact with our website, including pages visited, time spent, and referring URLs.
• Cookies: we use cookies and similar tracking technologies to enhance your experience on our site.`,
  },
  {
    title: "How We Use Your Information",
    content: `We use the information we collect to:

• Respond to your inquiries, booking requests, and messages.
• Send you updates, newsletters, or promotional content if you have opted in.
• Improve and personalize your experience on our website.
• Analyze website traffic and usage patterns to enhance our services.
• Comply with legal obligations.

We will never sell, rent, or share your personal information with third parties for their marketing purposes without your explicit consent.`,
  },
  {
    title: "Cookies and Tracking",
    content: `Our website uses cookies to:

• Remember your preferences and settings.
• Analyze site traffic through analytics tools.
• Provide a personalized experience.

You may disable cookies through your browser settings; however, some features of our website may not function properly if cookies are disabled. We also use third-party analytics services (such as Umami Analytics) that collect anonymized usage data.`,
  },
  {
    title: "Data Security",
    content: `We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. Your data is stored on secure servers. However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.`,
  },
  {
    title: "Third-Party Links",
    content: `Our website contains links to third-party websites, including Amazon for book purchases, and external music platforms. We are not responsible for the privacy practices or content of these external sites. We encourage you to review the privacy policies of any third-party sites you visit.`,
  },
  {
    title: "Your Rights",
    content: `Depending on your location, you may have certain rights regarding your personal information, including:

• The right to access the personal information we hold about you.
• The right to request correction of inaccurate data.
• The right to request deletion of your personal data.
• The right to opt out of marketing communications at any time.

To exercise any of these rights, please contact us using the information below.`,
  },
  {
    title: "Children's Privacy",
    content: `Our website is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe we have inadvertently collected information from a child, please contact us immediately and we will take steps to delete such information.`,
  },
  {
    title: "Changes to This Policy",
    content: `We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on this page with an updated effective date. Your continued use of our website after any changes constitutes your acceptance of the revised policy.`,
  },
  {
    title: "Contact Us",
    content: `If you have any questions about this Privacy Policy or our data practices, please contact us at:

Les LaMotte — Imagineer
Email: les@leslamotte.com
Website: leslamotte.com`,
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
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
            Effective Date: January 1, 2025 &nbsp;·&nbsp; Last Updated: March 2026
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
            <Link href="/contact" className="btn-outline-gold">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
