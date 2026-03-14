import { useState, useRef, useEffect } from "react";
import { Film, ChevronRight, CheckCircle, AlertCircle, Clapperboard } from "lucide-react";
import { trpc } from "@/lib/trpc";

// ── Scroll-reveal hook ─────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

// ── Field component ────────────────────────────────────────────────────────
function Field({
  label,
  required,
  children,
  error,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[#c9a84c] text-xs tracking-[0.18em] uppercase font-medium">
        {label}
        {required && <span className="text-[#c9a84c] ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-red-400 text-xs flex items-center gap-1 mt-0.5">
          <AlertCircle size={11} />
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full bg-[#111] border border-[#c9a84c]/20 text-white placeholder-white/25 px-4 py-3 text-sm focus:outline-none focus:border-[#c9a84c]/60 focus:bg-[#161616] transition-colors";

// ── Page ───────────────────────────────────────────────────────────────────
export default function FilmInquiry() {
  const heroReveal = useReveal();
  const formReveal = useReveal();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    company: "",
    email: "",
    website: "",
    message: "",
  });
  const [productionTypes, setProductionTypes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const PRODUCTION_OPTIONS = ["Narrative Feature", "Limited Series", "Documentary"] as const;

  function toggleProductionType(type: string) {
    setProductionTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  const submit = trpc.filmInquiry.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => setErrors({ _form: err.message }),
  });

  function validate() {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Please enter a valid email";
    if (form.website && !/^https?:\/\/.+/.test(form.website))
      e.website = "Website must start with http:// or https://";
    return e;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    submit.mutate({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      company: form.company.trim() || undefined,
      email: form.email.trim(),
      website: form.website.trim() || undefined,
      message: form.message.trim() || undefined,
      productionTypes: productionTypes.length > 0 ? (productionTypes as ("Narrative Feature" | "Limited Series" | "Documentary")[]) : undefined,
    });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative py-28 flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a00] via-[#0a0a0a] to-[#0a0a12]" />
        {/* Film grain */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundSize: "256px 256px",
          }}
        />
        {/* Decorative film strip lines */}
        <div className="absolute left-0 top-0 bottom-0 w-10 flex flex-col justify-around opacity-10">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="h-5 mx-1.5 bg-[#c9a84c] rounded-sm" />
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-10 flex flex-col justify-around opacity-10">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="h-5 mx-1.5 bg-[#c9a84c] rounded-sm" />
          ))}
        </div>

        <div
          ref={heroReveal.ref}
          className="relative z-10 text-center px-6 max-w-3xl mx-auto"
          style={{
            opacity: heroReveal.visible ? 1 : 0,
            transform: heroReveal.visible ? "translateY(0)" : "translateY(28px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-[#c9a84c]/40 text-[#c9a84c] text-xs tracking-[0.2em] uppercase px-4 py-2 rounded-full mb-8">
            <Clapperboard size={12} />
            Film &amp; Television Adaptation Opportunity
          </div>

          <h1
            className="font-display uppercase text-white leading-none mb-4"
            style={{ fontSize: "clamp(2.2rem, 7vw, 5rem)", letterSpacing: "-0.02em" }}
          >
            Film &amp; Television{" "}
            <span className="text-[#c9a84c]">Adaptation Opportunity</span>
          </h1>

          <p className="text-base md:text-lg text-white/55 max-w-2xl mx-auto leading-relaxed">
            Producers and Development Partners Invited
          </p>

          <div className="w-16 h-px bg-[#c9a84c]/40 mx-auto mt-8" />
        </div>
      </section>

      {/* ── Form Section ──────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div
          ref={formReveal.ref}
          className="max-w-2xl mx-auto"
          style={{
            opacity: formReveal.visible ? 1 : 0,
            transform: formReveal.visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.8s ease 0.1s, transform 0.8s ease 0.1s",
          }}
        >
          {submitted ? (
            /* ── Success state ─────────────────────────────────────────── */
            <div className="border border-[#c9a84c]/30 bg-[#0f0f0f] p-12 text-center">
              {/* Gold corner accents */}
              <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-[#c9a84c]" />
              <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-[#c9a84c]" />
              <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-[#c9a84c]" />
              <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-[#c9a84c]" />

              <CheckCircle size={48} className="text-[#c9a84c] mx-auto mb-6" />
              <h2
                className="font-display text-white uppercase mb-4"
                style={{ fontSize: "clamp(1.6rem, 4vw, 2.5rem)" }}
              >
                Inquiry Received
              </h2>
              <p className="font-serif italic text-[#c9a84c] text-lg mb-4">
                "The best stories start with a single conversation."
              </p>
              <p className="text-white/50 text-sm leading-relaxed max-w-md mx-auto mb-8">
                Thank you for reaching out about a film adaptation. Les will personally review your inquiry and be in
                touch soon.
              </p>
              <a
                href="/film"
                className="inline-flex items-center gap-2 border border-[#c9a84c]/40 text-[#c9a84c] text-sm tracking-widest uppercase px-8 py-3 hover:border-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors"
              >
                <Film size={14} />
                Back to Film
              </a>
            </div>
          ) : (
            /* ── Form ──────────────────────────────────────────────────── */
            <div className="relative">
              {/* Gold corner accents */}
              <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-[#c9a84c] z-10 pointer-events-none" />
              <div className="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 border-[#c9a84c] z-10 pointer-events-none" />
              <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 border-[#c9a84c] z-10 pointer-events-none" />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-[#c9a84c] z-10 pointer-events-none" />

              <div className="border border-[#c9a84c]/20 bg-[#0d0d0d] p-8 md:p-12">
                {/* Form header */}
                <div className="mb-10">
                  <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-3">
                    Film &amp; Television Adaptation Opportunity
                  </div>
                  <h2
                    className="font-display text-white uppercase leading-none mb-5"
                    style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.2rem)" }}
                  >
                    Submit Your Credentials
                  </h2>
                  <p className="text-white/60 text-sm leading-relaxed mb-4">
                    Les LaMotte is seeking experienced producers, production companies, and development partners
                    interested in adapting <em className="text-[#c9a84c] not-italic font-medium">Imagineer Your Future</em> for
                    film or television.
                  </p>
                  <p className="text-white/40 text-sm leading-relaxed">
                    Parties with a demonstrated track record in narrative features, limited series, or documentary
                    productions are encouraged to submit their credentials and a brief statement of interest below.
                    Qualified inquiries will receive additional information for consideration.
                  </p>
                  <div className="w-12 h-px bg-[#c9a84c]/30 mt-6" />
                </div>

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                  {/* Name row */}
                  <div className="grid sm:grid-cols-2 gap-6">
                    <Field label="First Name" required error={errors.firstName}>
                      <input
                        type="text"
                        name="firstName"
                        value={form.firstName}
                        onChange={handleChange}
                        placeholder="Jane"
                        className={inputClass}
                        autoComplete="given-name"
                      />
                    </Field>
                    <Field label="Last Name" required error={errors.lastName}>
                      <input
                        type="text"
                        name="lastName"
                        value={form.lastName}
                        onChange={handleChange}
                        placeholder="Smith"
                        className={inputClass}
                        autoComplete="family-name"
                      />
                    </Field>
                  </div>

                  {/* Company */}
                  <Field label="Company / Organization" error={errors.company}>
                    <input
                      type="text"
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="Acme Productions (optional)"
                      className={inputClass}
                      autoComplete="organization"
                    />
                  </Field>

                  {/* Email */}
                  <Field label="Email Address" required error={errors.email}>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jane@example.com"
                      className={inputClass}
                      autoComplete="email"
                    />
                  </Field>

                  {/* Website */}
                  <Field label="Website" error={errors.website}>
                    <input
                      type="url"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://yourwebsite.com (optional)"
                      className={inputClass}
                      autoComplete="url"
                    />
                  </Field>

                  {/* Production Type */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[#c9a84c] text-xs tracking-[0.18em] uppercase font-medium">
                      Production Type <span className="text-white/30 normal-case tracking-normal font-normal ml-1">(select all that apply)</span>
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {PRODUCTION_OPTIONS.map((option) => {
                        const checked = productionTypes.includes(option);
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => toggleProductionType(option)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 border text-sm transition-colors ${
                              checked
                                ? "border-[#c9a84c] bg-[#c9a84c]/15 text-[#c9a84c]"
                                : "border-[#c9a84c]/20 text-white/50 hover:border-[#c9a84c]/50 hover:text-white/80 hover:bg-[#c9a84c]/05"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 border flex items-center justify-center shrink-0 transition-colors ${
                                checked ? "border-[#c9a84c] bg-[#c9a84c]" : "border-white/30"
                              }`}
                            >
                              {checked && (
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                  <path d="M1 4L3.5 6.5L9 1" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              )}
                            </span>
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message */}
                  <Field label="Statement of Interest" error={errors.message}>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Briefly describe your track record, the type of production you envision, and your interest in adapting Imagineer Your Future… (optional)"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>

                  {/* Form-level error */}
                  {errors._form && (
                    <p className="text-red-400 text-sm flex items-center gap-2">
                      <AlertCircle size={14} />
                      {errors._form}
                    </p>
                  )}

                  {/* Submit */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submit.isPending}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#5c1a1a] text-white font-semibold text-sm tracking-widest uppercase px-12 py-4 hover:bg-[#7a2222] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {submit.isPending ? (
                        <>
                          <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Submit Inquiry
                          <ChevronRight size={16} />
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-white/25 text-xs">
                    Your information is kept confidential and used solely to respond to your inquiry.
                  </p>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Back to Film CTA ───────────────────────────────────────────────── */}
      {!submitted && (
        <section className="py-12 px-6 border-t border-[#c9a84c]/10 text-center">
          <a
            href="/film"
            className="inline-flex items-center gap-2 text-[#c9a84c]/60 text-sm tracking-widest uppercase hover:text-[#c9a84c] transition-colors"
          >
            <Film size={13} />
            Back to Film Page
          </a>
        </section>
      )}
    </div>
  );
}
