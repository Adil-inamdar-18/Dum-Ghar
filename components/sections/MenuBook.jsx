"use client";
import { useEffect, useRef, useState } from "react";
import { brand, dishes, sides, sweets } from "../../lib/dishes";
import AddButton from "../AddButton";
import Food from "../Food";
import Glide from "../fx/Glide";
import { useSmoothScroll } from "../../lib/hooks";

const chapters = [
  { title: "Biryani", note: "Har handi order par dum hoti hai", list: dishes },
  { title: "Saath mein", note: "Raita, salan aur grill", list: sides },
  { title: "Meetha aur thanda", note: "Khane ke baad", list: sweets },
];

// Chaudi screen par do panne (khuli kitaab), warna ek hi panna
const SPREAD = "(min-width: 900px) and (min-height: 500px)";

// Itni jagah ho to section pehle ruk jaata hai, phir scroll ke saath cover khulta hai (globals.css mein yahi shart hai)
const PIN = "(min-width: 900px) and (min-height: 500px), (min-width: 600px) and (min-height: 900px)";
// ruke hue scroll ka hissa: HOLD tak band, agle TURN mein khulta hai, baaki padhne ke liye
const HOLD = 0.12, TURN = 0.4;
const pinned = () => window.matchMedia(PIN).matches;

function Dishes({ list }) {
  return (
    <ul className="dishes" style={{ "--rows": list.length }}>
      {list.map((d) => (
        <li key={d.id}>
          <Food id={d.id} />
          <div>
            <h3><i className={`mark ${d.veg ? "veg" : ""}`} title={d.veg ? "Veg" : "Non-veg"} />{d.name}</h3>
            <p>{d.desc}</p>
            <div className="buy"><b>₹{d.price}</b><AddButton id={d.id} /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function MenuBook() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [spread, setSpread] = useState(false);
  const { title, note, list } = chapters[page];
  // baayein panne par naam aur categories ek khaana lete hain, isliye wahan kam dishes
  const split = spread ? Math.max(1, list.length - 3) : 0;

  useEffect(() => {
    const query = window.matchMedia(SPREAD);
    const update = () => setSpread(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Pin wali screen: cover ka kon scroll se (--o: 0 band, 1 khula), upar scroll karo to wapas band
  const [section, scrollTo] = useSmoothScroll((p) => {
    if (!pinned()) return section.current.style.removeProperty("--o");
    const v = Math.min(1, Math.max(0, (p - HOLD) / TURN));
    const o = v * v * (3 - 2 * v);
    section.current.style.setProperty("--o", o.toFixed(4));
    setOpen(o > 0.97);
  }, 1.8);

  // Phone par (kitaab screen se lambi): aadhi screen mein dikhe to khulo, poora bahar jaaye tab band.
  useEffect(() => {
    const query = window.matchMedia(PIN);
    let io;
    const start = () => {
      io?.disconnect();
      if (query.matches) return;
      io = new IntersectionObserver(
        ([e]) => {
          const need = 0.5 * Math.min(e.boundingClientRect.height, window.innerHeight);
          if (e.intersectionRect.height >= need) setOpen(true);
          else if (!e.isIntersecting) setOpen(false);
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
      );
      io.observe(section.current);
    };
    start();
    query.addEventListener("change", start);
    return () => {
      query.removeEventListener("change", start);
      io?.disconnect();
    };
  }, [section]);

  // tap aur "Cover band karo": pin par scroll hi le jaata hai, taaki scroll aur cover saath rahein
  const toggle = (next) => (pinned() ? scrollTo(next ? HOLD + TURN + 0.02 : 0) : setOpen(next));

  const head = (
    <div className="intro-row">
      <Glide className="chips" role="tablist" aria-label="Menu categories">
        {chapters.map((c, i) => (
          <button key={c.title} role="tab" aria-selected={i === page} className={`btn ink ${i === page ? "on" : ""}`} onClick={() => setPage(i)}>{c.title}</button>
        ))}
      </Glide>
      <div className="heading">
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
    </div>
  );

  return (
    <section id="menu" ref={section} className="menu green">
      <div className="menu-stage">
        {/* sirf sajawat: lakdi ki table, spotlight aur aas-paas rakhe bartan */}
        <div className="menu-scene" aria-hidden="true">
          <div className="prop salan"><img src="/art/salan.webp" alt="" loading="lazy" /><i /><i /><i /></div>
          <div className="prop kebab"><img src="/art/kebab.webp" alt="" loading="lazy" /><i /><i /><i /></div>
          <div className="prop raita"><img src="/art/raita.webp" alt="" loading="lazy" /></div>
          <div className="prop phirni"><img src="/art/phirni.webp" alt="" loading="lazy" /></div>
          <img className="spice anise" src="/art/anise.webp" alt="" loading="lazy" />
          <img className="spice chilli" src="/art/chilli.webp" alt="" loading="lazy" />
          <img className="spice mint" src="/art/mint.webp" alt="" loading="lazy" />
        </div>
        <div className={`book ${open ? "open" : ""}`}>
          <div className="page right" inert={!open}>
            {!spread && head}
            <Dishes list={list.slice(split)} />
            <button className="close" onClick={() => toggle(false)}>Cover band karo</button>
          </div>
          {/* cover: kabhi hide nahi hota, sirf kabze par ghoomta hai. Uska andar wala hissa baayan panna hai */}
          <div className="cover">
            <button className="face front" onClick={() => toggle(true)} inert={open} aria-label="Menu kholo">
              <span className="corners"><i /><i /><i /><i /></span>
              <svg className="emblem" viewBox="0 0 120 110">
                <path d="M30 55 H90 C96 75 84 98 60 98 C36 98 24 75 30 55 Z M26 55 H94 M46 42 C38 32 54 26 46 12 M62 42 C54 32 70 26 62 12 M78 42 C70 32 86 26 78 12" />
              </svg>
              <strong>{brand.name}</strong>
              <em>{brand.tagline}</em>
              <span className="ribbon" />
              <small>Menu kholne ke liye tap karo</small>
            </button>
            <div className="face back" inert={!open || !spread}>
              {spread && (
                <div className="page left">
                  {head}
                  <Dishes list={list.slice(0, split)} />
                  <span className="folio">{brand.name} · {brand.hours}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}