"use client";
import { useEffect, useRef, useState } from "react";
import { catalog, offers } from "../../lib/dishes";
import { reducedMotion } from "../../lib/hooks";
import { parallax } from "../../lib/parallax";
import AddButton from "../AddButton";
import Food from "../Food";
import Sprinkle from "../Sprinkle";
import Glide from "../fx/Glide";

const title = (w) => w[0] + w.slice(1).toLowerCase();

// Itni height ho to section ruk jaata hai aur upar-neeche scroll se offers slide hote hain (globals.css mein yahi shart hai)
const PIN = "(min-width: 861px) and (min-height: 560px), (max-width: 860px) and (min-height: 620px)";

export default function Offers() {
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const section = useRef(null);
  const slide = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: reducedMotion() ? "auto" : "smooth" });
  // ruke hue section ka poora scroll: section ki height minus ek screen
  const span = () => section.current.offsetHeight - section.current.firstElementChild.offsetHeight;

  useEffect(() => {
    let last = -1;
    const onScroll = () => {
      if (!window.matchMedia(PIN).matches) return;
      const done = Math.min(1, Math.max(0, -section.current.getBoundingClientRect().top / span()));
      const i = Math.round(done * (offers.length - 1));
      if (i !== last) slide((last = i));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // tab dabane par page ko us offer ki jagah le jaate hain, taaki scroll aur slide saath rahein
  const show = (i) => {
    if (!window.matchMedia(PIN).matches) return slide(i);
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (offers.length - 1)) * span(), behavior: reducedMotion() ? "auto" : "smooth" });
  };
  return (
    <section ref={section} id="offers" className="offers" style={{ "--slides": offers.length }}>
      <div className="offers-stage">
        <div className="track" ref={track} onScroll={(e) => setActive(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
          {offers.map((o) => {
            const old = catalog[o.base].price;
            return (
              <article key={o.id} inert={offers[active].id !== o.id} className="screen poster" style={{ "--tone": o.color }} onPointerMove={parallax}>
                {/* har offer ka apna mahaul: baarish, jashn, raat, dhoop, swagat */}
                <div className={`mood mood-${o.word.toLowerCase()}`} aria-hidden="true"><i /><i /></div>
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
                  <span className="vapour" aria-hidden="true"><i /><i /><i /></span>
                  <span className="seal-price">₹{o.price}<small>{Math.round((1 - o.price / old) * 100)}% off</small></span>
                </div>
              </article>
            );
          })}
        </div>
        <Glide className="tabs">
          {offers.map((o, i) => <button key={o.id} className={i === active ? "on" : ""} onClick={() => show(i)}>{title(o.word)}</button>)}
        </Glide>
      </div>
    </section>
  );
}