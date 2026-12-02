import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import NavLink from "@/components/NavLink";
import { ShoppingCart, Star, Package, Mail, Bell, CreditCard, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const PRODUCTS = [
  {
    id: "christmas-cabin-kit",
    name: "DIY Christmas Cabin Kit",
    tagline: "Build a magical miniature log cabin — a family holiday tradition",
    description: "Les LaMotte's signature DIY Christmas Cabin Kit lets you build a beautiful, detailed miniature log cabin complete with a snowy rooftop, warm glowing windows, and festive decorations. A perfect family project that creates lasting holiday memories.",
    features: [
      "Pre-cut natural wood pieces — no power tools needed",
      "Detailed step-by-step illustrated instructions",
      "Includes LED string lights for warm glow effect",
      "Decorative snow powder and holiday accents",
      "Suitable for ages 12 and up",
      "Finished size: approximately 12\" × 8\" × 9\"",
    ],
    price: "$29.99",
    stripeProductId: "christmas-cabin-kit",
    status: "available", // "available" | "notify" | "coming-soon"
    badge: "New Christmas Product",
    category: "Holiday",
    notifyUrl: "mailto:les@leslamotte.com?subject=DIY Christmas Cabin Kit - Notify Me",
  },
];

const COMING_SOON = [
  {
    name: "Imagineer Journal",
    description: "A guided journal for dreaming big and planning your future — based on Les's Imagineer philosophy.",
    category: "Books & Stationery",
  },
  {
    name: "SolarTrek Map Print",
    description: "A limited-edition art print of Les's cross-country SolarTrek route, hand-signed by Les.",
    category: "Art & Prints",
  },
  {
    name: "Imagineer Workbook",
    description: "The companion workbook to the Imagineer Your Future book — exercises, prompts, and goal-setting tools.",
    category: "Books & Stationery",
  },
];

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("revealed"); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal();
  return <div ref={ref} className={`reveal-section ${className}`}>{children}</div>;
}

function BuyDirectButton({ productId, label = "Buy Direct" }: { productId: string; label?: string }) {
  const [loading, setLoading] = useState(false);
  const createCheckout = trpc.shop.createCheckout.useMutation();

  const handleBuy = async () => {
    setLoading(true);
    try {
      toast.info("Redirecting to secure checkout…");
      const { url } = await createCheckout.mutateAsync({
        productId,
        origin: window.location.origin,
        quantity: 1,
      });
      window.open(url, "_blank");
    } catch (err) {
      toast.error("Could not open checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBuy}
      disabled={loading}
      className="btn-outline-gold px-6 py-3 disabled:opacity-60"
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <CreditCard size={14} />}
      {loading ? "Opening Checkout…" : label}
    </button>
  );
}

export default function Shop() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <>
      <Helmet>
        <title>Shop — Les LaMotte</title>
        <meta
          name="description"
          content="Shop handcrafted DIY kits, specialty holiday products, and Imagineer lifestyle goods by Les LaMotte."
        />
        <link rel="canonical" href="https://leslamotte.com/shop" />
      </Helmet>
      <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Page Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(107,26,36,0.5), transparent)",
          }}
        />
        <div className="container relative z-10 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-widest uppercase mb-6"
            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "rgba(212,168,67,0.08)" }}
          >
            <ShoppingCart size={12} /> Specialty Shop
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-wider mb-6" style={{ color: "var(--color-foreground)" }}>
            THE SHOP
          </h1>
          <p className="font-serif italic text-xl md:text-2xl max-w-2xl mx-auto mb-6" style={{ color: "var(--color-gold)" }}>
            "Specialty DIY products and Imagineer lifestyle goods"
          </p>
          <p className="font-sans text-base max-w-xl mx-auto" style={{ color: "var(--color-muted-foreground)" }}>
            Handcrafted kits, limited-edition prints, and unique products designed by Les LaMotte.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container">
          <RevealSection>
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>Featured Products</span>
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
            </div>
          </RevealSection>

          {PRODUCTS.map((product) => (
            <RevealSection key={product.id}>
              <div
                className="rounded-xl border overflow-hidden mb-8 hover-lift"
                style={{ borderColor: "var(--color-gold)", background: "var(--color-surface)" }}
              >
                <div className="grid md:grid-cols-5 gap-0">
                  {/* Product Visual */}
                  <div
                    className="md:col-span-2 min-h-72 flex flex-col items-center justify-center p-10 relative"
                    style={{
                      background: "linear-gradient(135deg, rgba(107,26,36,0.25), #1e1b17)",
                    }}
                  >
                    {/* Badge */}
                    <div
                      className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-sans font-medium"
                      style={{ background: "var(--color-gold)", color: "#0e0d0b" }}
                    >
                      {product.badge}
                    </div>

                    {/* Product Icon */}
                    <div
                      className="w-24 h-24 rounded-xl flex items-center justify-center mb-4 border-2 hover-scale"
                      style={{ borderColor: "var(--color-gold)", background: "rgba(212,168,67,0.08)" }}
                    >
                      <Package size={40} style={{ color: "var(--color-gold)" }} />
                    </div>
                    <div className="font-display text-xl tracking-wider text-center" style={{ color: "var(--color-foreground)" }}>
                      {product.name}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={12} fill="#d4a843" style={{ color: "var(--color-gold)" }} />
                      ))}
                    </div>
                    {/* Status Badge */}
                    <div
                      className="mt-4 px-4 py-1.5 rounded-full text-xs font-sans font-semibold tracking-wide"
                      style={{
                        background: product.status === "available" ? "rgba(26,140,62,0.2)" : "rgba(107,26,36,0.25)",
                        color: product.status === "available" ? "#27ae60" : "#c45a5a",
                        border: `1px solid ${product.status === "available" ? "rgba(26,140,62,0.4)" : "rgba(107,26,36,0.5)"}`,
                      }}
                    >
                      {product.status === "available" ? "In Stock" : product.status === "notify" ? "Notify Me When Available" : "Coming Soon"}
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="md:col-span-3 p-8 flex flex-col justify-center">
                    <div
                      className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-sans tracking-wide w-fit"
                      style={{ background: "rgba(212,168,67,0.08)", color: "var(--color-gold)", border: "1px solid rgba(212,168,67,0.2)" }}
                    >
                      {product.category}
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
                      {product.name}
                    </h2>
                    <p className="font-serif italic text-base mb-4" style={{ color: "var(--color-gold)" }}>
                      {product.tagline}
                    </p>
                    <p className="font-sans text-sm leading-relaxed mb-6" style={{ color: "var(--color-muted-foreground)" }}>
                      {product.description}
                    </p>

                    {/* Features */}
                    <div className="mb-8">
                      <div className="font-sans text-xs tracking-widest uppercase mb-3" style={{ color: "var(--color-gold)" }}>
                        What's Included
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {product.features.map((feature) => (
                          <div key={feature} className="flex items-start gap-2 font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                            <span style={{ color: "var(--color-gold)" }} className="mt-0.5 shrink-0">✦</span>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CTA */}
                    {product.status === "notify" ? (
                      <div>
                        <p className="font-sans text-sm mb-4" style={{ color: "var(--color-muted-foreground)" }}>
                          This product is currently out of stock. Sign up to be notified when it's back in stock.
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <a
                            href={product.notifyUrl}
                            className="btn-outline-gold px-6 py-3"
                          >
                            <Bell size={14} /> Notify Me
                          </a>
                          <NavLink
                            href="/contact"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded border font-sans text-sm font-medium transition-all duration-200"
                            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
                          >
                            <Mail size={14} /> Ask a Question
                          </NavLink>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {/* Price */}
                        <div className="flex items-baseline gap-2 mb-5">
                          <span className="font-display text-3xl tracking-wider" style={{ color: "var(--color-gold)" }}>
                            {product.price}
                          </span>
                          <span className="font-sans text-xs tracking-wide uppercase" style={{ color: "var(--color-muted-foreground)" }}>USD</span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <BuyDirectButton productId={product.stripeProductId} label="Buy Direct — Secure Checkout" />
                          <NavLink
                            href="/contact"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded border font-sans text-sm font-medium transition-all duration-200"
                            style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
                          >
                            <Mail size={14} /> Ask a Question
                          </NavLink>
                        </div>
                        <p className="font-sans text-xs mt-3" style={{ color: "var(--color-muted-foreground)" }}>
                          Secure checkout powered by Stripe.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </section>

      {/* Coming Soon */}
      <RevealSection>
        <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
              <span className="font-sans text-xs tracking-widest uppercase" style={{ color: "var(--color-gold)" }}>Coming Soon</span>
              <div className="h-px flex-1 max-w-12" style={{ background: "var(--color-gold)" }} />
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {COMING_SOON.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border p-6"
                  style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
                >
                  <div
                    className="inline-block mb-3 px-2 py-0.5 rounded text-xs font-sans"
                    style={{ background: "rgba(212,168,67,0.08)", color: "var(--color-gold)" }}
                  >
                    {item.category}
                  </div>
                  <h3 className="font-display text-xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
                    {item.name}
                  </h3>
                  <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    {item.description}
                  </p>
                  <div
                    className="mt-4 inline-block px-3 py-1 rounded-full text-xs font-sans"
                    style={{ background: "rgba(70,67,64,0.5)", color: "var(--color-muted-foreground)", border: "1px solid var(--color-border)" }}
                  >
                    Coming Soon
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Newsletter CTA */}
      <RevealSection>
        <section className="py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="container text-center">
            <h2 className="font-display text-3xl md:text-4xl tracking-wider mb-4" style={{ color: "var(--color-foreground)" }}>
              STAY IN THE LOOP
            </h2>
            <p className="font-sans text-base mb-6 max-w-lg mx-auto" style={{ color: "var(--color-muted-foreground)" }}>
              Subscribe to the Imagineer newsletter to be the first to know when new products launch, go back in stock, or when exclusive deals are available.
            </p>
            <button
              onClick={() => {
                const footer = document.querySelector('footer');
                if (footer) footer.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-outline-gold px-8 py-3"
            >
              Subscribe to Newsletter
            </button>
          </div>
        </section>
      </RevealSection>
    </div>
    </>
  );
}
