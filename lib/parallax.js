import { reducedMotion } from "./hooks";

let frame = 0;

// Sirf mouse par, aur ek frame mein ek hi baar
export const parallax = (e) => {
  if (e.pointerType !== "mouse" || reducedMotion()) return;
  const el = e.currentTarget;
  const { clientX, clientY } = e;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((clientY - r.top) / r.height - 0.5).toFixed(3));
  });
};
