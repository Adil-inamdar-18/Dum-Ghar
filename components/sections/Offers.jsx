"use client";
import { useRef, useState } from "react";
import { catalog, offers } from "../../lib/dishes";
import { reducedMotion } from "../../lib/hooks";
import { parallax } from "../../lib/parallax";
import AddButton from "../AddButton";
import Food from "../Food";
import Sprinkle from "../Sprinkle";

const title = (w) => w[0] + w.slice(1).toLowerCase();

export default function Offers() {
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const show = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: reducedMotion() ? "auto" : "smooth" });
  return (
    <section id="offers" className="offers">
      <div className="track" ref={track} onScroll={(e) => setActive(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
        {offers.map((o) => {
          const old = catalog[o.base].price;
          return (
            <article key={o.id} inert={offers[active].id !== o.id} className="screen poster" style={{ "--tone": o.color }} onPointerMove={parallax}>
              <div className="word" style={{ "--len": o.word.length }}>{title(o.word)}</div>
              <Sprinkle />
              <div className="promo">
                <h3>{o.name}</h3>
                <p>{catalog[o.base].desc}</p>
                <div className="actions">
                  <AddButton id={o.id} label={`Add for ₹${o.price}`} />
                  <s>₹{old}</s>
                </div>
              </div>
              <div className="plate">
                <Food id={o.id} className="hero" />
                <span className="seal-price">₹{o.price}<small>{Math.round((1 - o.price / old) * 100)}% off</small></span>
              </div>
            </article>
          );
        })}
      </div>
      <div className="tabs">
        {offers.map((o, i) => <button key={o.id} className={i === active ? "on" : ""} onClick={() => show(i)}>{title(o.word)}</button>)}
      </div>
    </section>
  );
}
