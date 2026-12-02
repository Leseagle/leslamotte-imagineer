import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `target` over `duration` ms when `active` becomes true.
 * Uses requestAnimationFrame with a performance.now() fallback for
 * cross-browser compatibility (Safari, Firefox, Chrome, Edge).
 */
export function useCountUp(target: number, duration = 2000, active = false) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;

    // Respect reduced-motion preference or missing rAF by jumping straight to target
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof requestAnimationFrame === "undefined") {
      setCount(target);
      return;
    }

    // Reset on activation
    startRef.current = null;
    setCount(0);

    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = Math.max(0, timestamp - startRef.current);
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    // Guarantee final target is reached even if rAF is throttled (e.g. background tab / mobile Safari)
    timerRef.current = setTimeout(() => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      setCount(target);
    }, duration + 400);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, target, duration]);

  return count;
}
