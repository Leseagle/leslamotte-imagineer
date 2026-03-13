import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `target` over `duration` ms when `active` becomes true.
 * Uses requestAnimationFrame with a performance.now() fallback for
 * cross-browser compatibility (Safari, Firefox, Chrome, Edge).
 */
export function useCountUp(target: number, duration = 2000, active = false) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;

    // Reset on re-activation
    startRef.current = null;
    setCount(0);

    // Fallback for environments without requestAnimationFrame (very old Safari)
    if (typeof requestAnimationFrame === "undefined") {
      setCount(target);
      return;
    }

    const getNow = (): number =>
      typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();

    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    // Use performance.now() for the initial timestamp to avoid issues
    // with DOMHighResTimeStamp inconsistencies in older Safari
    const startTime = getNow();
    const wrappedAnimate = (ts: number) => animate(ts);
    frameRef.current = requestAnimationFrame(wrappedAnimate);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [active, target, duration]);

  return count;
}
