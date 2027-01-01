import { reducedMotion } from "./hooks";

// Poore page ke liye ek hi pointer listener: magnetic buttons aur cards ka velocity tilt. Sirf mouse par
const MAGNET = ".hero-fire .actions .btn.on, [data-magnetic]";
const TILT = "#combos .card";
const clamp = (v, m) => Math.max(-m, Math.min(m, v));

export function pointerFx() {
  let magnet = null, card = null, last = null, idle = 0;
  const drop = () => {
    if (magnet) magnet.style.translate = "";
    magnet = null;
  };
  const level = () => {
    card?.style.removeProperty("--rx");
    card?.style.removeProperty("--ry");
  };
  const move = (e) => {
    if (e.pointerType !== "mouse" || reducedMotion()) return;
    const m = e.target.closest?.(MAGNET);
    if (m !== magnet) drop();
    magnet = m;
    if (m) {
      const r = m.getBoundingClientRect();
      m.style.translate = `${clamp((e.clientX - r.left - r.width / 2) * 0.16, 9)}px ${clamp((e.clientY - r.top - r.height / 2) * 0.22, 6)}px`;
    }
    const c = e.target.closest?.(TILT);
    if (c !== card) {
      level();
      card = c;
      last = null;
    }
    if (!c) return;
    // jitni tez mouse, utna jhukav; rukte hi seedha
    if (last) {
      const dt = Math.max(8, e.timeStamp - last.t);
      c.style.setProperty("--ry", `${clamp(((e.clientX - last.x) / dt) * 5, 6).toFixed(2)}deg`);
      c.style.setProperty("--rx", `${clamp((-(e.clientY - last.y) / dt) * 5, 5).toFixed(2)}deg`);
    }
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    clearTimeout(idle);
    idle = setTimeout(level, 110);
  };
  const leave = () => {
    drop();
    level();
  };
  document.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    leave();
    clearTimeout(idle);
    document.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}