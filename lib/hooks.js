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

// Tall sticky section: state sirf tab badalti hai jab step badle (har scroll par re-render nahi).
// Lagataar progress CSS variable --p mein jaata hai.
export function useScrollSteps(count) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  // sticky child ki asli height, taaki mobile address bar se hisaab na bigde
  const span = () => ref.current.offsetHeight - ref.current.firstElementChild.offsetHeight;

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, -ref.current.getBoundingClientRect().top / Math.max(1, span())));
      ref.current.style.setProperty("--p", p.toFixed(3));
      setStep(Math.min(count - 1, Math.floor(p * count)));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [count]);

  const jump = useCallback(
    (i) => {
      const top = ref.current.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((i + 0.5) / count) * span(), behavior: reducedMotion() ? "auto" : "smooth" });
    },
    [count]
  );
  return [ref, step, jump];
}
