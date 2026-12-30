"use client";
import { useState } from "react";
import photos from "../lib/photos.json";
import { catalog, single } from "../lib/dishes";

const has = (id) => photos.includes(id);
const art = new Set(single.map((d) => d.id));

// Apni photo -> render -> naam wali plate. Jab tak image load na ho, naam dikhta hai.
function Pic({ id, eager }) {
  const sources = [has(id) && `/images/${id}.webp`, art.has(id) && `/art/${id}.webp`].filter(Boolean);
  const [tried, setTried] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[tried];
  const fail = () => {
    setLoaded(false);
    setTried((n) => n + 1);
  };
  // hydration se pehle load/error ho chuka ho to onLoad nahi aata
  const check = (img) => {
    if (!img?.complete) return;
    if (img.naturalWidth) setLoaded(true);
    else if (img.getAttribute("src") === src) fail();
  };

  return (
    <span className={`pic ${has(id) && tried === 0 ? "photo" : "cutout"} ${loaded ? "ready" : ""}`}>
      {!loaded && <span className="hold">{catalog[id].name}</span>}
      {src && <img key={src} ref={check} src={src} alt={catalog[id].name} loading={eager ? "eager" : "lazy"} decoding="async" onLoad={() => setLoaded(true)} onError={fail} />}
    </span>
  );
}

export default function Food({ id, className = "", eager = false }) {
  const item = catalog[id];
  const key = has(id) || art.has(id) ? id : item.base;
  if (key) return <figure className={`food ${className}`}><Pic key={key} id={key} eager={eager} /></figure>;

  // combo: saari dishes ek saath sajaayi hui
  const parts = [...new Set(item.parts)].slice(0, 5);
  return (
    <figure className={`food spread ${className}`}>
      {parts.map((p) => <Pic key={p} id={p} eager={eager} />)}
    </figure>
  );
}
