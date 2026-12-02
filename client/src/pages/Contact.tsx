import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: () => {},
  });

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }); },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact.mutate(form);
  };

  return (
    <>
      <Helmet>
        <title>Contact Les LaMotte — Get in Touch</title>
        <meta name="description" content="Reach out to Les LaMotte for speaking inquiries, media requests, book signings, or general questions. Les personally responds to every message." />
        <link rel="canonical" href="https://leslamotte.com/contact" />
      </Helmet>
      <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <section
        className="py-20 text-center relative overflow-hidden"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,168,67,0.05) 0%, transparent 70%), #121110",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Get In Touch</span>
          <h1 className="font-display mb-4" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}>CONTACT</h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p className="font-sans text-base" style={{ color: "var(--color-muted-foreground)" }}>
            Book Les to speak, inquire about workshops, or just say hello.
          </p>
          <div className="mt-6">
            <ShareButton url="https://leslamotte.com/contact" title="Contact Les LaMotte" description="Reach out to Les LaMotte for speaking inquiries, media requests, or general questions." />
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="reveal-left space-y-8">
              <div>
                <span className="gold-badge mb-4 inline-block">Reach Out</span>
                <h2 className="font-display mb-4" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "var(--color-foreground)" }}>
                  LET'S CONNECT
                </h2>
                <p className="font-sans text-sm leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                  Whether you want to book Les for a speaking engagement, inquire about a SolarTrek workshop, discuss a creative project, or simply connect — Les would love to hear from you.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: Mail, label: "Email", value: "les@leslamotte.com", href: "mailto:les@leslamotte.com" },
                  { icon: MapPin, label: "Based In", value: "Minneapolis, Minnesota", href: null },
                  { icon: Phone, label: "Speaking Inquiries", value: "Use the contact form", href: null },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-4 p-4 rounded-lg" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(212,168,67,0.1)", border: "1px solid rgba(212,168,67,0.3)" }}>
                        <Icon size={18} style={{ color: "var(--color-gold)" }} />
                      </div>
                      <div>
                        <div className="font-sans text-xs tracking-widest uppercase mb-0.5" style={{ color: "var(--color-muted-foreground)" }}>{item.label}</div>
                        {item.href ? (
                          <a href={item.href} className="font-sans text-sm font-medium hover:text-[#d4a843] transition-colors" style={{ color: "var(--color-foreground)" }}>{item.value}</a>
                        ) : (
                          <div className="font-sans text-sm font-medium" style={{ color: "var(--color-foreground)" }}>{item.value}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <blockquote className="pull-quote">
                "Imagineer Your Future — it starts with a conversation."
              </blockquote>
            </div>

            {/* Contact Form */}
            <div className="reveal-right">
              {submitted ? (
                <div
                  className="h-full flex flex-col items-center justify-center text-center p-12 rounded-xl"
                  style={{ background: "var(--color-card)", border: "1px solid rgba(212,168,67,0.3)" }}
                >
                  <CheckCircle size={56} className="mb-4" style={{ color: "var(--color-gold)" }} />
                  <h3 className="font-display text-2xl mb-3" style={{ color: "var(--color-foreground)" }}>MESSAGE SENT!</h3>
                  <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    Thank you for reaching out. Les will get back to you soon.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="p-8 rounded-xl space-y-5"
                  style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
                >
                  <h3 className="font-display text-xl mb-2" style={{ color: "var(--color-foreground)" }}>SEND A MESSAGE</h3>

                  {[
                    { id: "name", label: "Your Name", type: "text", placeholder: "John Smith", required: true },
                    { id: "email", label: "Email Address", type: "email", placeholder: "john@example.com", required: true },
                    { id: "subject", label: "Subject", type: "text", placeholder: "Speaking Inquiry / Workshop / General", required: false },
                  ].map((field) => (
                    <div key={field.id}>
                      <label className="block font-sans text-xs tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                        {field.label}{field.required && " *"}
                      </label>
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        required={field.required}
                        value={form[field.id as keyof typeof form]}
                        onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                        className="w-full px-4 py-3 rounded font-sans text-sm transition-colors"
                        style={{
                          background: "var(--color-input)",
                          border: "1px solid var(--color-border)",
                          color: "var(--color-foreground)",
                          outline: "none",
                        }}
                        onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                        onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                      />
                    </div>
                  ))}

                  <div>
                    <label className="block font-sans text-xs tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      minLength={10}
                      placeholder="Tell Les about your project, event, or question (at least 10 characters)…"
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-3 rounded font-sans text-sm transition-colors resize-none"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitContact.isPending}
                    className="btn-outline-gold w-full justify-center"
                  >
                    {submitContact.isPending ? "Sending…" : (<><Send size={16} /> Send Message</>)}
                  </button>

                  {submitContact.isError && (
                    <p className="font-sans text-sm text-center" style={{ color: "#d44a3a" }}>
                      {(() => {
                        const raw = submitContact.error?.message || "";
                        try {
                          const parsed = JSON.parse(raw);
                          if (Array.isArray(parsed) && parsed[0]?.message) return parsed[0].message;
                        } catch {
                          // plain error message
                        }
                        return raw && raw.length < 180
                          ? raw
                          : "Something went wrong. Please try again or email les@leslamotte.com directly.";
                      })()}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
