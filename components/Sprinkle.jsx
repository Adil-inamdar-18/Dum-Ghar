"use client";
import { useInView } from "../lib/hooks";

// Hawa mein tairte masale; --mx/--my se halka parallax
const bits = [
  ["mint", 6, 18, 70], ["anise", 88, 14, 84], ["chilli", 93, 62, 110],
  ["mint", 80, 82, 54], ["anise", 4, 74, 48],
];

export default function Sprinkle() {
  // screen ke bahar animation ruki rehti hai
  const [ref, seen] = useInView("0px");
  return (
    <div ref={ref} className={`sprinkle ${seen ? "" : "paused"}`} aria-hidden="true">
      {bits.map(([name, x, y, w], i) => (
        <span key={i} style={{ left: `${x}%`, top: `${y}%`, width: w, "--d": i % 2 ? 14 : -22 }}>
          <img src={`/art/${name}.webp`} alt="" style={{ animationDelay: `${-i * 1.7}s` }} />
        </span>
      ))}
    </div>
  );
}
