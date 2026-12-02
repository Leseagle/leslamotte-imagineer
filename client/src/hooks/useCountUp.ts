import { useEffect, useRef, useState } from "react";

/**
 * Counts smoothly up to `target` over `duration` ms when `active` becomes true.
 * Initializes at `target` so SSR, crawlers, mobile viewports, and fast scrolls
 * never get stuck displaying "0+".
 */
export function useCountUp(target: number, duration = 1200, active = false) {
  const [count, setCount] = useState(target);
  const hasAnimatedRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    setCount(target);
  }, [target]);

  useEffect(() => {
    if (!active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    // Respect reduced-motion preference or missing rAF by keeping target
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof requestAnimationFrame === "undefined" || target <= 1) {
      setCount(target);
      return;
    }

    const startValue = Math.max(1, Math.round(target * 0.25));
    startRef.current = null;
    setCount(startValue);

    const finish = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setCount(target);
    };

    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = Math.max(0, timestamp - startRef.current);
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + eased * (target - startValue));
      setCount(Math.min(target, Math.max(startValue, nextValue)));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        finish();
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    // Guarantee final target is reached even if rAF is throttled (e.g. background tab / mobile Safari)
    timerRef.current = setTimeout(finish, duration + 250);

    const onVisibilityChange = () => {
      if (document.hidden) finish();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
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
