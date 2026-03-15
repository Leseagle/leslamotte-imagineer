import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import ShareButton from "@/components/ShareButton";
import { Link } from "wouter";
import {
  Mic,
  Users,
  Calendar,
  MapPin,
  DollarSign,
  CheckCircle,
  Star,
  ArrowRight,
  Award,
  BookOpen,
  Zap,
  Heart,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

// ── Speaking Topics ────────────────────────────────────────────────────────
const TOPICS = [
  {
    icon: Heart,
    title: "Imagineer Your Future",
    desc: "Les's signature keynote — helping audiences discover their core passions and build the life they were designed to live.",
    duration: "45–90 min",
  },
  {
    icon: DollarSign,
    title: "From $14 to $14 Million",
    desc: "The entrepreneurship story that defies logic — a raw, inspiring account of faith, resilience, and relentless pursuit of purpose.",
    duration: "45–60 min",
  },
  {
    icon: Zap,
    title: "Energy Independence & Innovation",
    desc: "A forward-looking talk on solar energy, DIY innovation, and the power of practical problem-solving in the modern world.",
    duration: "30–60 min",
  },
  {
    icon: BookOpen,
    title: "The Creative Life",
    desc: "For writers, musicians, and artists — unlocking creative voice, overcoming fear, and building a sustainable creative practice.",
    duration: "45–60 min",
  },
  {
    icon: Award,
    title: "Faith, Music & Purpose",
    desc: "A deeply personal talk weaving together Les's musical journey, spiritual convictions, and the pursuit of a purpose-driven life.",
    duration: "45–90 min",
  },
  {
    icon: Users,
    title: "Custom Keynote",
    desc: "Les works with event organizers to craft a custom presentation tailored to your audience, theme, and organizational goals.",
    duration: "Flexible",
  },
];

// ── Testimonials ───────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    quote:
      "Les has a rare gift — he connects with every person in the room. Our audience left energized, inspired, and ready to act.",
    name: "Conference Organizer",
    org: "National Leadership Summit",
  },
  {
    quote:
      "The Imagineer Your Future keynote was exactly what our team needed. Les brought authenticity and practical wisdom in equal measure.",
    name: "Event Director",
    org: "Corporate Retreat, Southwest Region",
  },
  {
    quote:
      "From the first word to the last, Les held the room. His story is remarkable and his delivery is world-class.",
    name: "Pastor",
    org: "Community Church, Texas",
  },
];

// ── Event Types ────────────────────────────────────────────────────────────
const EVENT_TYPES = [
  "Corporate Conference",
  "Church / Faith Community",
  "School / University",
  "Community Event",
  "Workshop / Seminar",
  "Private Event",
  "Virtual / Online",
  "Other",
];

const AUDIENCE_SIZES = [
  "Under 50",
  "50–150",
  "150–500",
  "500–1,000",
  "1,000+",
  "Virtual / Unlimited",
];

// ── Form State ─────────────────────────────────────────────────────────────
type BookingForm = {
  name: string;
  email: string;
  organization: string;
  eventType: string;
  eventDate: string;
  location: string;
  audienceSize: string;
  topic: string;
  budget: string;
  message: string;
};

const EMPTY_FORM: BookingForm = {
  name: "",
  email: "",
  organization: "",
  eventType: "",
  eventDate: "",
  location: "",
  audienceSize: "",
  topic: "",
  budget: "",
  message: "",
};

export default function Speaking() {
  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const submitBooking = trpc.contact.submit.useMutation({
    onSuccess: () => setSubmitted(true),
  });

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(
      ".reveal, .reveal-left, .reveal-right"
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("visible");
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `Speaking Inquiry: ${form.eventType || "Event"} — ${form.organization || "Unknown Org"}`;
    const message = `Organization: ${form.organization}
Event Type: ${form.eventType}
Event Date: ${form.eventDate || "TBD"}
Location: ${form.location || "TBD"}
Audience Size: ${form.audienceSize || "Unknown"}
Requested Topic: ${form.topic || "Open to suggestions"}
Budget Range: ${form.budget || "Not specified"}

Additional Notes:
${form.message}`;

    submitBooking.mutate({
      name: form.name,
      email: form.email,
      subject,
      message,
    });
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Helmet>
        <title>Book Les LaMotte to Speak — Motivational Speaker &amp; Imagineer</title>
        <meta name="description" content="Book Les LaMotte for your next event. Award-winning motivational speaker inspiring audiences to discover their core passions and Imagineer their future." />
        <link rel="canonical" href="https://leslamotte.com/speaking" />
      </Helmet>
      <div
        className="min-h-screen pt-20"
        style={{ background: "var(--color-background)" }}
      >
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section
        className="relative py-24 text-center overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.07) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-3xl relative z-10">
          <span className="gold-badge mb-6 inline-block">
            <Mic size={12} /> Book Les to Speak
          </span>
          <h1
            className="font-display mb-4"
            style={{
              fontSize: "clamp(3rem, 8vw, 6rem)",
              color: "var(--color-foreground)",
            }}
          >
            SPEAKING &{" "}
            <span style={{ color: "var(--color-gold)" }}>BOOKING</span>
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <blockquote className="pull-quote text-center border-0 pl-0 mb-8 max-w-xl mx-auto">
            "Every great movement starts with a single inspired person. Let Les
            help your audience become that person."
          </blockquote>
          <button onClick={scrollToForm} className="btn-outline-gold">
            Request a Booking <ArrowRight size={18} />
          </button>
          <div className="mt-4">
            <ShareButton url="https://leslamotte.com/speaking" title="Book Les LaMotte to Speak" description="Award-winning motivational speaker inspiring audiences to discover their core passions and Imagineer their future." />
          </div>
        </div>
      </section>

      {/* ── WHY LES ──────────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="reveal-left">
              <span className="gold-badge mb-4 inline-block">Why Les?</span>
              <h2
                className="font-display mb-6"
                style={{
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                  color: "var(--color-foreground)",
                }}
              >
                A SPEAKER WHO HAS{" "}
                <span style={{ color: "var(--color-gold)" }}>LIVED IT</span>
              </h2>
              <p
                className="font-sans text-base leading-relaxed mb-4"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les LaMotte doesn't speak from theory. He speaks from
                experience — the kind forged in real failure, real faith, and
                real breakthrough. From $14 to $14 million. From a garage
                prototype to 25 patents in 36 countries. From a personal
                creative crisis to multi-award winning music.
              </p>
              <p
                className="font-sans text-base leading-relaxed mb-8"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les connects with audiences because he is one of them — a
                person who faced impossible odds and chose to Imagineer his way
                forward. His talks are equal parts inspiration, practical
                wisdom, and authentic story.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Mic, label: "Keynote Speaker" },
                  { icon: Users, label: "Workshop Facilitator" },
                  { icon: Award, label: "Award-Winning Musician" },
                  { icon: BookOpen, label: "Published Author" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon size={16} style={{ color: "var(--color-gold)" }} />
                    <span
                      className="font-sans text-sm"
                      style={{ color: "var(--color-muted-foreground)" }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="reveal-right">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: "20+", label: "Years Speaking" },
                  { value: "9+", label: "Music Awards" },
                  { value: "7+", label: "Books Published" },
                  { value: "36+", label: "Countries Reached" },
                ].map(({ value, label }) => (
                  <div
                    key={label}
                    className="dark-card p-6 text-center"
                  >
                    <div className="stat-number">{value}</div>
                    <div className="stat-label">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TOPICS ───────────────────────────────────────────────────────── */}
      <section
        className="py-20"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div className="text-center mb-12 reveal">
            <span className="gold-badge mb-4 inline-block">Topics</span>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                color: "var(--color-foreground)",
              }}
            >
              SPEAKING <span style={{ color: "var(--color-gold)" }}>TOPICS</span>
            </h2>
            <div
              className="gold-line mx-auto mt-4"
              style={{ width: "60px" }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {TOPICS.map((topic, i) => (
              <div
                key={topic.title}
                className={`dark-card p-6 reveal delay-${Math.min((i % 3 + 1) * 100, 300)}`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: "oklch(0.82 0.1 75 / 0.1)",
                      border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                    }}
                  >
                    <topic.icon
                      size={18}
                      style={{ color: "var(--color-gold)" }}
                    />
                  </div>
                  <div>
                    <h3
                      className="font-display text-lg leading-tight"
                      style={{ color: "var(--color-foreground)" }}
                    >
                      {topic.title}
                    </h3>
                    <span
                      className="font-sans text-xs"
                      style={{ color: "var(--color-gold-dim)" }}
                    >
                      {topic.duration}
                    </span>
                  </div>
                </div>
                <p
                  className="font-sans text-sm leading-relaxed"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  {topic.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12 reveal">
            <span className="gold-badge mb-4 inline-block">
              <Star size={12} /> Testimonials
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                color: "var(--color-foreground)",
              }}
            >
              WHAT PEOPLE{" "}
              <span style={{ color: "var(--color-gold)" }}>SAY</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className={`dark-card p-8 reveal delay-${(i + 1) * 100}`}
              >
                <div
                  className="font-display text-4xl mb-4"
                  style={{ color: "var(--color-gold)", lineHeight: 1 }}
                >
                  "
                </div>
                <blockquote
                  className="font-serif italic text-base leading-relaxed mb-6"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  {t.quote}
                </blockquote>
                <div>
                  <div
                    className="font-sans text-sm font-semibold"
                    style={{ color: "var(--color-foreground)" }}
                  >
                    {t.name}
                  </div>
                  <div
                    className="font-sans text-xs"
                    style={{ color: "var(--color-gold-dim)" }}
                  >
                    {t.org}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOOKING FORM ─────────────────────────────────────────────────── */}
      <section
        ref={formRef}
        className="py-20"
        style={{
          background: "oklch(0.07 0.004 60)",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-3xl">
          <div className="text-center mb-12 reveal">
            <span className="gold-badge mb-4 inline-block">
              <Calendar size={12} /> Request a Booking
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                color: "var(--color-foreground)",
              }}
            >
              BOOK LES TO{" "}
              <span style={{ color: "var(--color-gold)" }}>SPEAK</span>
            </h2>
            <div
              className="gold-line mx-auto mt-4 mb-4"
              style={{ width: "60px" }}
            />
            <p
              className="font-sans text-sm"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Fill out the form below and Les's team will respond within 2
              business days.
            </p>
          </div>

          {submitted ? (
            <div
              className="dark-card p-12 text-center reveal"
              style={{ borderColor: "oklch(0.82 0.1 75 / 0.4)" }}
            >
              <CheckCircle
                size={48}
                className="mx-auto mb-4"
                style={{ color: "var(--color-gold)" }}
              />
              <h3
                className="font-display text-2xl mb-3"
                style={{ color: "var(--color-foreground)" }}
              >
                BOOKING REQUEST RECEIVED
              </h3>
              <p
                className="font-sans text-sm mb-6"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Thank you for your interest in booking Les. We'll be in touch
                within 2 business days to discuss your event.
              </p>
              <Link href="/" className="btn-outline-gold">
                Return Home
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="dark-card p-8 md:p-10 space-y-6 reveal"
            >
              {/* Contact Info */}
              <div>
                <h3
                  className="font-display text-lg mb-4"
                  style={{ color: "var(--color-gold)" }}
                >
                  YOUR CONTACT INFORMATION
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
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
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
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
                </div>
                <div className="mt-4">
                  <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                    Organization / Company
                  </label>
                  <input
                    type="text"
                    name="organization"
                    value={form.organization}
                    onChange={handleChange}
                    placeholder="Your organization name"
                    className="w-full px-4 py-3 rounded font-sans text-sm"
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
              </div>

              {/* Event Details */}
              <div>
                <h3
                  className="font-display text-lg mb-4"
                  style={{ color: "var(--color-gold)" }}
                >
                  EVENT DETAILS
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      Event Type
                    </label>
                    <select
                      name="eventType"
                      value={form.eventType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded font-sans text-sm"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: form.eventType ? "var(--color-foreground)" : "var(--color-muted-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    >
                      <option value="">Select event type…</option>
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      <Calendar size={12} className="inline mr-1" />
                      Event Date
                    </label>
                    <input
                      type="date"
                      name="eventDate"
                      value={form.eventDate}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded font-sans text-sm"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-foreground)",
                        outline: "none",
                        colorScheme: "dark",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      <MapPin size={12} className="inline mr-1" />
                      Location / City
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="City, State or Virtual"
                      className="w-full px-4 py-3 rounded font-sans text-sm"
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
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      <Users size={12} className="inline mr-1" />
                      Audience Size
                    </label>
                    <select
                      name="audienceSize"
                      value={form.audienceSize}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded font-sans text-sm"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: form.audienceSize ? "var(--color-foreground)" : "var(--color-muted-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    >
                      <option value="">Estimated audience size…</option>
                      {AUDIENCE_SIZES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Topic & Budget */}
              <div>
                <h3
                  className="font-display text-lg mb-4"
                  style={{ color: "var(--color-gold)" }}
                >
                  TOPIC & BUDGET
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      Preferred Topic
                    </label>
                    <select
                      name="topic"
                      value={form.topic}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded font-sans text-sm"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: form.topic ? "var(--color-foreground)" : "var(--color-muted-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    >
                      <option value="">Select a topic…</option>
                      {TOPICS.map((t) => (
                        <option key={t.title} value={t.title}>{t.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                      <DollarSign size={12} className="inline mr-1" />
                      Budget Range
                    </label>
                    <select
                      name="budget"
                      value={form.budget}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded font-sans text-sm"
                      style={{
                        background: "var(--color-input)",
                        border: "1px solid var(--color-border)",
                        color: form.budget ? "var(--color-foreground)" : "var(--color-muted-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                    >
                      <option value="">Select budget range…</option>
                      <option value="Under $1,000">Under $1,000</option>
                      <option value="$1,000–$2,500">$1,000–$2,500</option>
                      <option value="$2,500–$5,000">$2,500–$5,000</option>
                      <option value="$5,000–$10,000">$5,000–$10,000</option>
                      <option value="$10,000+">$10,000+</option>
                      <option value="To be discussed">To be discussed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block font-sans text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                  Additional Details *
                </label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell Les about your event, audience, and what you're hoping to achieve…"
                  className="w-full px-4 py-3 rounded font-sans text-sm resize-none"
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
                disabled={submitBooking.isPending}
                className="btn-outline-gold w-full justify-center"
                style={{ opacity: submitBooking.isPending ? 0.7 : 1 }}
              >
                {submitBooking.isPending ? (
                  "Sending…"
                ) : (
                  <>
                    Submit Booking Request <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p
                className="font-sans text-xs text-center"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Les's team typically responds within 2 business days. For urgent
                inquiries, email{" "}
                <a
                  href="mailto:les@leslamotte.com"
                  className="hover:text-[oklch(0.82_0.1_75)] transition-colors"
                  style={{ color: "var(--color-gold-dim)" }}
                >
                  les@leslamotte.com
                </a>
              </p>
            </form>
          )}
        </div>
      </section>
      </div>
    </>
  );
}
