import { useCallback, useEffect, useRef, useState } from "react";

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Element screen par hai ya nahi
export function useInView(rootMargin = "100px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, seen];
}

// Tall sticky section ka progress (0..1), narm kiya hua. speed = zyada se zyada progress per second,
// taaki tez scroll par bhi animation ek ek karke dikhe. onFrame seedha DOM badalta hai (re-render nahi).
export function useSmoothScroll(onFrame, speed) {
  const ref = useRef(null);
  const paint = useRef(onFrame);
  paint.current = onFrame;
  // sticky child ki asli height, taaki mobile address bar se hisaab na bigde
  const span = () => ref.current.offsetHeight - ref.current.firstElementChild.offsetHeight;

  useEffect(() => {
    let frame = 0, last = 0, target = 0, now = 0;
    const tick = (time) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
      last = time;
      const rest = target - now;
      if (reducedMotion() || Math.abs(rest) < 0.001) now = target;
      else now += Math.sign(rest) * Math.min(Math.abs(rest) * (1 - Math.exp(-9 * dt)), speed * dt);
      paint.current(now);
      frame = now === target ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    };
    const measure = () => {
      target = Math.min(1, Math.max(0, -ref.current.getBoundingClientRect().top / Math.max(1, span())));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [speed]);

  const scrollTo = useCallback((p) => {
    const top = ref.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + p * span(), behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);
  return [ref, scrollTo];
}

// Section ke paas aakar scroll ruke to use header ke neeche poora bitha do.
// Sirf aate waqt ek baar: door gaye bina dobara nahi kheenchta, isliye aage scroll kabhi nahi atakta.
// full = true: section poori window bharta hai (header ke peeche tak), isliye upar se 0 par bithao
export function useSettle(full = false) {
  const ref = useRef(null);
  useEffect(() => {
    let timer, armed = true, held = false;
    const settle = () => {
      if (held || !window.matchMedia("(min-height: 500px)").matches) return;
      const off = ref.current.getBoundingClientRect().top - (full ? 0 : document.querySelector("header").offsetHeight);
      if (Math.abs(off) > window.innerHeight * 0.3) armed = true;
      else if (Math.abs(off) > window.innerHeight * 0.08) return;
      else if (armed) {
        armed = false;
        if (Math.abs(off) > 2) window.scrollBy({ top: off, behavior: reducedMotion() ? "auto" : "smooth" });
      }
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 220);
    };
    const down = () => (held = true);
    const up = () => {
      held = false;
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("touchend", up, { passive: true });
    window.addEventListener("mouseup", up);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", down);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("touchend", up);
      window.removeEventListener("mouseup", up);
    };
  }, [full]);
  return ref;
}