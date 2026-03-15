import { Link } from "wouter";

const SECTIONS = [
  {
    title: "Acceptance of Terms",
    content: `By accessing and using this website (leslamotte-imagineer), you accept and agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use our website.

These terms apply to all visitors, users, and others who access or use the website.`,
  },
  {
    title: "Use of the Website",
    content: `You agree to use this website only for lawful purposes and in a manner that does not infringe the rights of others. You must not:

• Use the website in any way that violates applicable local, national, or international laws or regulations.
• Transmit any unsolicited or unauthorized advertising or promotional material.
• Attempt to gain unauthorized access to any part of the website or its related systems.
• Use the website to transmit harmful, offensive, or disruptive content.
• Reproduce, duplicate, copy, or resell any part of our website in violation of these terms.`,
  },
  {
    title: "Intellectual Property",
    content: `All content on this website — including but not limited to text, graphics, logos, images, audio recordings, book excerpts, song lyrics, and software — is the property of Les LaMotte or its content suppliers and is protected by applicable copyright, trademark, and intellectual property laws.

You may not reproduce, distribute, modify, create derivative works of, publicly display, or exploit any content from this website without prior written permission from Les LaMotte.`,
  },
  {
    title: "Books and Products",
    content: `Links to Amazon and other third-party retailers are provided for your convenience. Les LaMotte is not responsible for the terms, policies, or practices of Amazon or any other third-party platform. Purchases made through external links are subject to the terms and conditions of those platforms.

Prices, availability, and product descriptions are subject to change without notice.`,
  },
  {
    title: "Members Area",
    content: `Access to the Members area requires registration and authentication. By creating an account, you agree to:

• Provide accurate and complete information during registration.
• Maintain the security of your account credentials.
• Notify us immediately of any unauthorized use of your account.
• Take responsibility for all activities that occur under your account.

We reserve the right to terminate accounts that violate these terms or engage in inappropriate behavior.`,
  },
  {
    title: "Contact Form and Communications",
    content: `When you submit a message through our contact form, you consent to us using your contact information to respond to your inquiry. We will not use your contact information for unsolicited marketing without your explicit consent.

Response times are not guaranteed. Les LaMotte reserves the right to decline speaking engagements, workshop bookings, or other requests at his sole discretion.`,
  },
  {
    title: "Disclaimer of Warranties",
    content: `This website is provided on an "as is" and "as available" basis without any warranties of any kind, either express or implied. We do not warrant that the website will be uninterrupted, error-free, or free of viruses or other harmful components.

To the fullest extent permitted by law, we disclaim all warranties, including implied warranties of merchantability, fitness for a particular purpose, and non-infringement.`,
  },
  {
    title: "Limitation of Liability",
    content: `To the fullest extent permitted by applicable law, Les LaMotte shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of, or inability to use, this website or its content.

Our total liability to you for any claims arising from these terms or your use of the website shall not exceed the amount you paid us, if any, in the twelve months preceding the claim.`,
  },
  {
    title: "External Links",
    content: `Our website contains links to external websites that are not operated by us. We have no control over the content and practices of those sites and cannot accept responsibility or liability for their respective privacy policies or terms.

We encourage you to review the terms and privacy policies of any external sites you visit.`,
  },
  {
    title: "Changes to These Terms",
    content: `We reserve the right to modify these Terms of Service at any time. Changes will be effective immediately upon posting to the website. Your continued use of the website after any changes constitutes your acceptance of the new terms.

We will make reasonable efforts to notify users of significant changes.`,
  },
  {
    title: "Governing Law",
    content: `These Terms of Service are governed by and construed in accordance with the laws of the United States. Any disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts located in the United States.`,
  },
  {
    title: "Contact Information",
    content: `If you have any questions about these Terms of Service, please contact us at:

Les LaMotte — Imagineer
Email: les@leslamotte.com
Website: leslamotte.com`,
  },
];

export default function Terms() {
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
            TERMS OF SERVICE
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
              Please read these Terms of Service carefully before using the Les LaMotte Imagineer website. These terms govern your access to and use of our website, content, and services.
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
            <Link href="/privacy" className="btn-outline-gold">
              Privacy Policy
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
