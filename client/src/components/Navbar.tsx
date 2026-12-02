import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, ChevronDown, Mail, BookOpen, Users, ImageIcon, Settings, Lock, Info, Disc3, LayoutDashboard, MessageSquare, Film } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useNavVisibility } from "@/hooks/useNavVisibility";
import { trpc } from "@/lib/trpc";

const NAV_LINKS = [
  { label: "Home",        href: "/",         navKey: "home" },
  { label: "Speaking",    href: "/speaking", navKey: "speaking" },
  { label: "Author",      href: "/books",    navKey: "books" },
  { label: "Music",       href: "/music",       navKey: "music" },
  { label: "Music Store", href: "/music-store", navKey: "music-store" },
  { label: "Portfolio",   href: "/portfolio",navKey: "portfolio" },
  { label: "Media",       href: "/radio",    navKey: "radio" },
  { label: "Film",        href: "/film",     navKey: "film" },
  { label: "Media Kit",   href: "/media-kit",navKey: "media-kit" },
  { label: "Contact",     href: "/contact",  navKey: "contact" },
  { label: "Members",     href: "/members",  navKey: "members" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    return sessionStorage.getItem("admin_unlocked") === "true";
  });
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [emailError, setEmailError] = useState("");
  const [location] = useLocation();
  const { user, refresh } = useAuth();
  const isAdmin = user?.role === "admin";
  const adminLogin = trpc.auth.adminLogin.useMutation();
  const { isVisible } = useNavVisibility();
  const adminRef = useRef<HTMLLIElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Close admin dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) {
        setAdminOpen(false);
        setShowEmailPrompt(false);
        setEmailInput("");
        setEmailError("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [location]);

  // Handler to close mobile menu and scroll to top
  const handleNavClick = useCallback(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Focus email input when prompt appears
  useEffect(() => {
    if (showEmailPrompt && emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, [showEmailPrompt]);

  const handleXClick = () => {
    if (adminUnlocked && isAdmin) {
      // Already unlocked and authenticated, toggle dropdown
      setAdminOpen((o) => !o);
    } else {
      // Show email + passcode prompt
      setShowEmailPrompt(true);
      setEmailError("");
      setEmailInput("");
      setPasscodeInput("");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput.trim().toLowerCase();
    const passcode = passcodeInput.trim();
    if (!email || !passcode) {
      setEmailError("Email and passcode are required");
      return;
    }
    try {
      await adminLogin.mutateAsync({
        email,
        passcode,
      });
      setAdminUnlocked(true);
      sessionStorage.setItem("admin_unlocked", "true");
      await refresh();
      setShowEmailPrompt(false);
      setEmailInput("");
      setPasscodeInput("");
      setEmailError("");
      setAdminOpen(true);
    } catch (err: any) {
      setEmailError(err?.message || "Access denied");
    }
  };

  return (
    <nav className={`navbar ${scrolled ? "navbar-solid" : "navbar-transparent"}`}>
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link href="/" onClick={handleNavClick} className="flex items-center gap-3 group shrink-0">
          <div
            className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300"
            style={{ borderColor: "var(--color-gold)", boxShadow: "none" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 16px rgba(212,168,67,0.5)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}
          >
            {/* Vitruvian Man SVG logo */}
            <svg
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7"
            >
              <circle cx="20" cy="8" r="3" stroke="#d4a843" strokeWidth="1.2" fill="none"/>
              <line x1="20" y1="11" x2="20" y2="26" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="11" y1="16" x2="29" y2="16" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="20" y1="26" x2="13" y2="36" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="20" y1="26" x2="27" y2="36" stroke="#d4a843" strokeWidth="1.2"/>
              <line x1="11" y1="14" x2="20" y2="18" stroke="#d4a843" strokeWidth="0.8" opacity="0.5"/>
              <line x1="29" y1="14" x2="20" y2="18" stroke="#d4a843" strokeWidth="0.8" opacity="0.5"/>
            </svg>
          </div>
          <div className="hidden sm:block">
            <div
              className="font-display text-lg md:text-xl leading-none tracking-widest"
              style={{ color: "var(--color-foreground)" }}
            >
              LES LAMOTTE
            </div>
            <div
              className="font-serif italic text-xs md:text-sm leading-none mt-0.5"
              style={{ color: "var(--color-gold)" }}
            >
              Imagineer
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <ul className="hidden xl:flex items-center gap-0 flex-1 justify-center">
            <li ref={adminRef} className="relative">
              <button
                onClick={handleXClick}
                className="relative px-2 py-1.5 rounded-md font-sans text-xs font-bold tracking-wide transition-all duration-200 flex items-center gap-1"
                style={{
                  color: (adminUnlocked && isAdmin && location.startsWith("/admin")) ? "#d4a843" : "#c4c0b8",
                  background: (adminUnlocked && isAdmin && location.startsWith("/admin")) ? "rgba(212,168,67,0.15)" : "transparent",
                  fontWeight: 700,
                  fontSize: "0.8rem",
                }}
                onMouseEnter={(e) => { if (!(adminUnlocked && isAdmin && location.startsWith("/admin"))) { e.currentTarget.style.color = "#f2f0ec"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}}
                onMouseLeave={(e) => { if (!(adminUnlocked && isAdmin && location.startsWith("/admin"))) { e.currentTarget.style.color = "#c4c0b8"; e.currentTarget.style.background = "transparent"; }}}
                aria-label="Admin access"
              >
                X
                {adminUnlocked && isAdmin && <ChevronDown size={11} className={`transition-transform ${adminOpen ? "rotate-180" : ""}`} />}
              </button>

              {/* Email + Passcode Prompt */}
              {showEmailPrompt && !(adminUnlocked && isAdmin) && (
                <div
                  className="absolute top-full left-0 mt-1 w-64 rounded border p-4 z-50"
                  style={{
                    background: "#161410",
                    borderColor: "var(--color-border)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                  }}
                >
                  <p className="font-sans text-xs mb-2" style={{ color: "var(--color-muted-foreground)" }}>
                    Enter admin email &amp; passcode:
                  </p>
                  <form onSubmit={handleEmailSubmit}>
                    <input
                      ref={emailInputRef}
                      type="email"
                      value={emailInput}
                      onChange={(e) => { setEmailInput(e.target.value); setEmailError(""); }}
                      placeholder="les@leslamotte.com"
                      className="w-full px-3 py-2 rounded border font-sans text-sm mb-2"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        borderColor: emailError ? "#ef4444" : "var(--color-border)",
                        color: "var(--color-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "#d4a843"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = emailError ? "#ef4444" : "var(--color-border)"; }}
                    />
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => { setPasscodeInput(e.target.value); setEmailError(""); }}
                      placeholder="Passcode"
                      className="w-full px-3 py-2 rounded border font-sans text-sm mb-2"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        borderColor: emailError ? "#ef4444" : "var(--color-border)",
                        color: "var(--color-foreground)",
                        outline: "none",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "#d4a843"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = emailError ? "#ef4444" : "var(--color-border)"; }}
                    />
                    {emailError && (
                      <p className="font-sans text-xs mb-2" style={{ color: "#ef4444" }}>{emailError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={adminLogin.isPending}
                      className="w-full px-3 py-2 rounded font-sans text-xs font-semibold tracking-wider uppercase transition-all"
                      style={{
                        background: "rgba(212,168,67,0.15)",
                        color: "#d4a843",
                        border: "1px solid rgba(212,168,67,0.3)",
                      }}
                    >
                      {adminLogin.isPending ? "Checking…" : "Unlock"}
                    </button>
                  </form>
                </div>
              )}

              {/* Admin Dropdown */}
              {adminOpen && adminUnlocked && isAdmin && (
                <div
                  className="absolute top-full left-0 mt-1 w-56 rounded border py-1 z-50"
                  style={{
                    background: "#161410",
                    borderColor: "var(--color-border)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                  }}
                >
                  <Link
                    href="/admin"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm font-semibold transition-colors"
                    style={{
                      color: location === "/admin" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <LayoutDashboard size={13} /> Admin Dashboard
                  </Link>
                  <div style={{ borderTop: "1px solid var(--color-border)", margin: "4px 0" }} />
                  <Link
                    href="/admin/music-store"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/music-store" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/music-store" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Disc3 size={13} /> Music Store Manager
                  </Link>
                  <Link
                    href="/admin/contact"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/contact" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/contact" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <MessageSquare size={13} /> Contact Messages
                  </Link>
                  <Link
                    href="/admin/film-inquiries"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/film-inquiries" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/film-inquiries" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Film size={13} /> Film Inquiries
                  </Link>
                  <Link
                    href="/admin/subscribers"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/subscribers" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/subscribers" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Mail size={13} /> Newsletter Subscribers
                  </Link>
                  <Link
                    href="/admin/blog"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location.startsWith("/admin/blog") ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location.startsWith("/admin/blog") ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <BookOpen size={13} /> Blog Posts
                  </Link>
                  <Link
                    href="/admin/contact-tracker"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/contact-tracker" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/contact-tracker" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Users size={13} /> Contact Tracker
                  </Link>
                  <Link
                    href="/admin/media-kit"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/media-kit" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/media-kit" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <ImageIcon size={13} /> Media Kit Assets
                  </Link>
                  <Link
                    href="/admin/private-contacts"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/private-contacts" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/private-contacts" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Lock size={13} /> Private Contacts
                  </Link>
                  <div style={{ borderTop: "1px solid var(--color-border)", margin: "4px 0" }} />
                  <Link
                    href="/admin/forms-guide"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/forms-guide" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/forms-guide" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Info size={13} /> Forms Guide
                  </Link>
                  <Link
                    href="/admin/nav-settings"
                    onClick={() => { setAdminOpen(false); window.scrollTo({ top: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2.5 font-sans text-sm transition-colors"
                    style={{
                      color: location === "/admin/nav-settings" ? "var(--color-gold)" : "var(--color-foreground)",
                      background: location === "/admin/nav-settings" ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    <Settings size={13} /> Nav Settings
                  </Link>
                </div>
              )}
            </li>
          {NAV_LINKS.filter(link => isVisible(link.navKey)).map((link) => {
            const isActive = location === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="relative px-2.5 py-1.5 rounded-md font-sans text-xs font-medium tracking-wide transition-all duration-200 block whitespace-nowrap"
                  style={{
                    color: isActive ? "#d4a843" : "#c4c0b8",
                    background: isActive ? "rgba(212,168,67,0.15)" : "transparent",
                    fontWeight: isActive ? 600 : 500,
                  }}
                  onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.color = "#f2f0ec"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}}
                  onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.color = "#c4c0b8"; e.currentTarget.style.background = "transparent"; }}}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Mobile Menu Button */}
        <button
          className="xl:hidden p-2 rounded transition-colors"
          style={{ color: "var(--color-foreground)" }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="xl:hidden border-t fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto"
          style={{
            background: "rgba(14, 13, 11, 0.98)",
            borderColor: "var(--color-border)",
            WebkitBackdropFilter: "blur(12px)",
            backdropFilter: "blur(12px)",
          }}
        >
          <ul className="container py-4 flex flex-col gap-1">
              <li>
                <Link
                  href="/admin"
                  onClick={handleNavClick}
                  className="flex items-center gap-2 px-3 py-3 font-sans text-sm font-bold tracking-wide rounded transition-colors w-full text-left"
                  style={{
                    color: location.startsWith("/admin") ? "#d4a843" : "#c4c0b8",
                    background: location.startsWith("/admin") ? "rgba(212,168,67,0.08)" : "transparent",
                  }}
                >
                  X (Admin{adminUnlocked && isAdmin ? " — Dashboard" : ""})
                </Link>
              </li>
              {adminUnlocked && isAdmin && (
                <>
                  {[
                    { label: "Music Store Manager", href: "/admin/music-store" },
                    { label: "Contact Messages", href: "/admin/contact" },
                    { label: "Film Inquiries", href: "/admin/film-inquiries" },
                    { label: "Newsletter Subscribers", href: "/admin/subscribers" },
                    { label: "Blog Posts", href: "/admin/blog" },
                    { label: "Contact Tracker", href: "/admin/contact-tracker" },
                    { label: "Media Kit Assets", href: "/admin/media-kit" },
                    { label: "Private Contacts", href: "/admin/private-contacts" },
                    { label: "Forms Guide", href: "/admin/forms-guide" },
                    { label: "Nav Settings", href: "/admin/nav-settings" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={handleNavClick}
                        className="block pl-7 pr-3 py-2 font-sans text-xs tracking-wide rounded transition-colors"
                        style={{
                          color: location === item.href ? "#d4a843" : "#9c9890",
                          background: location === item.href ? "rgba(212,168,67,0.08)" : "transparent",
                        }}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </>
              )}
            {NAV_LINKS.filter(link => isVisible(link.navKey)).map((link) => {
              const isActive = location === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={handleNavClick}
                    className="block px-3 py-3 font-sans text-sm font-medium tracking-wide rounded transition-colors"
                    style={{
                      color: isActive ? "#d4a843" : "#c4c0b8",
                      background: isActive ? "rgba(212,168,67,0.08)" : "transparent",
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
}
