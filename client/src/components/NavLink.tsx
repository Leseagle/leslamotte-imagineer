import { Link } from "wouter";
import { useNavVisibility } from "@/hooks/useNavVisibility";
import type { ReactNode, CSSProperties } from "react";

/**
 * A route-aware link that respects nav visibility settings.
 * Maps href paths to their navKey and hides the link when that navKey is toggled off.
 * Falls through to a regular Link if the path isn't togglable.
 */

const PATH_TO_NAV_KEY: Record<string, string> = {
  "/": "home",
  "/books": "books",
  "/speaking": "speaking",
  "/music": "music",
  "/music-store": "music",
  "/portfolio": "portfolio",
  "/radio": "radio",
  "/film": "film",
  "/film-inquiry": "film",
  "/media-kit": "media-kit",
  "/contact": "contact",
  "/members": "members",
};

function getNavKeyForPath(href: string): string | null {
  if (PATH_TO_NAV_KEY[href]) return PATH_TO_NAV_KEY[href];
  for (const [path, key] of Object.entries(PATH_TO_NAV_KEY)) {
    if (path !== "/" && href.startsWith(path)) return key;
  }
  return null;
}

interface NavLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}

export default function NavLink({ href, children, className, style, "aria-label": ariaLabel }: NavLinkProps) {
  const { isVisible } = useNavVisibility();
  const navKey = getNavKeyForPath(href);

  // If this path is togglable and currently hidden, render nothing
  if (navKey && !isVisible(navKey)) {
    return null;
  }

  return (
    <Link
      href={href}
      onClick={() => window.scrollTo({ top: 0 })}
      className={className}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  );
}

/**
 * Hook to check if a specific route path is visible based on nav settings.
 * Use this when you need conditional rendering of entire sections (not just links).
 */
export function useRouteVisible(href: string): boolean {
  const { isVisible } = useNavVisibility();
  const navKey = getNavKeyForPath(href);
  if (!navKey) return true;
  return isVisible(navKey);
}
