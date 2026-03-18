import { useState } from "react";
import { Share2, Linkedin, Link, Check } from "lucide-react";

interface ShareButtonProps {
  url?: string;
  title?: string;
  description?: string;
  className?: string;
}

export default function ShareButton({
  url,
  title,
  description,
  className = "",
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "https://leslamotte.com");
  const shareTitle = title ?? "Les LaMotte — Speaker, Author & Imagineer";
  const shareDesc = description ?? "Discover the world of Les LaMotte — motivational speaker, author, designer, and Imagineer.";

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);
  const encodedDesc = encodeURIComponent(shareDesc);

  const platforms = [
    {
      label: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}&summary=${encodedDesc}`,
      color: "hover:text-[#0A66C2]",
    },
  ];

  function handleCopy() {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setOpen(false);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className={`relative inline-flex items-center gap-2 ${className}`}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Share this page"
        className="btn-outline-gold inline-flex items-center gap-2 text-sm"
      >
        <Share2 size={15} />
        Share
      </button>

      {/* External Copied! badge — appears next to the button */}
      <span
        className="inline-flex items-center gap-1 text-xs font-sans px-2 py-1 rounded-full transition-all duration-300"
        style={{
          opacity: copied ? 1 : 0,
          transform: copied ? "translateX(0)" : "translateX(-6px)",
          pointerEvents: "none",
          background: "oklch(0.82 0.1 75 / 0.15)",
          color: "oklch(0.82 0.1 75)",
          border: "1px solid oklch(0.82 0.1 75 / 0.4)",
          whiteSpace: "nowrap",
        }}
      >
        <Check size={11} />
        Copied!
      </span>

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          {/* Dropdown */}
          <div
            className="absolute right-0 mt-2 z-50 rounded-lg border p-3 shadow-xl min-w-[180px]"
            style={{
              background: "var(--color-card)",
              borderColor: "rgba(212,168,67,0.3)",
            }}
          >
            <p className="text-xs mb-2 px-1" style={{ color: "var(--color-muted-foreground)" }}>
              Share this page
            </p>
            <div className="flex flex-col gap-1">
              {platforms.map(({ label, icon: Icon, href, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${color}`}
                  style={{ color: "var(--color-foreground)" }}
                >
                  <Icon size={15} />
                  {label}
                </a>
              ))}
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors hover:text-[oklch(0.82_0.1_75)] text-left w-full"
                style={{ color: "var(--color-foreground)" }}
              >
                {copied ? <Check size={15} /> : <Link size={15} />}
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
