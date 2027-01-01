"use client";
import { brand } from "../../lib/dishes";
import { useInView } from "../../lib/hooks";

export default function Last() {
  const [ref, seen] = useInView("0px");
  return (
    <footer ref={ref} className={`screen dark last ${seen ? "" : "paused"}`}>
      <img className="bed" src="/art/angeethi.webp" alt="" loading="lazy" />
      <div className="over">
        <h2 className="big glow">{brand.name}</h2>
        <p>{brand.tagline}</p>
        <p>{brand.hours}</p>
        <a className="btn on" href="#box">Order now</a>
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