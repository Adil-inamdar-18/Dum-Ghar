"use client";
import { brand } from "../../lib/dishes";
import { useInView } from "../../lib/hooks";

export default function Last() {
  const [ref, seen] = useInView("0px");
  return (
    <footer ref={ref} className={`screen dark last ${seen ? "" : "paused"}`}>
      <div className="bed" aria-hidden="true">
        <img src="/art/angeethi.webp" alt="" loading="lazy" />
        <img className="coal-glow" src="/art/angeethi-glow.webp" alt="" loading="lazy" />
      </div>
      <div className="smoke" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>
      <div className="embers" aria-hidden="true">
        {Array.from({ length: 42 }, (_, i) => (
          // har chingari ki jagah, raftaar aur naap i se, taaki server aur browser same rahein
          <i key={i} style={{ "--x": `${(i * 37 + 5) % 100}%`, "--y": `${(i * 53) % 46}%`, "--s": `${3 + (i % 4)}px`, "--t": `${4 + (i * 7) % 5}s`, "--d": `-${(i * 13) % 11}s`, "--sway": `${((i * 29) % 90) - 45}px` }} />
        ))}
      </div>
      <div className="over">
        <h2 className="big glow">{brand.name}</h2>
        <span className="divider" aria-hidden="true"><img src="/art/anise.webp" alt="" /></span>
        <p className="slogan">{brand.tagline}</p>
        <p className="hours">{brand.hours}</p>
        <a className="btn on" data-magnetic href="#box">Order now</a>
        <nav aria-label="Footer">
          <a href="#fire">Home</a>
          <a href="#table">Table</a>
          <a href="#menu">Menu</a>
          <a href="#combos">Combos</a>
          <a href="#offers">Offers</a>
        </nav>
      </div>
    </footer>
  );
}