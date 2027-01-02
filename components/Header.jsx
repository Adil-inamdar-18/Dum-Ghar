"use client";
import { useEffect, useState } from "react";
import { brand, totalOf } from "../lib/dishes";
import { useOrder } from "../lib/store";
import Glide from "./fx/Glide";
import Roll from "./fx/Roll";

const links = [["table", "Table"], ["menu", "Menu"], ["combos", "Combos"], ["offers", "Offers"]];

export default function Header() {
  const [here, setHere] = useState("");
  // screen ke beech mein jo section hai, uska link highlight
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const id = e.target.id;
        if (e.isIntersecting) setHere(id);
        else setHere((now) => (now === id ? "" : now));
      }),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    links.forEach(([id]) => io.observe(document.getElementById(id)));
    return () => io.disconnect();
  }, []);
  // sabse upar header hero mein ghula rehta hai
  const [top, setTop] = useState(true);
  useEffect(() => {
    const check = () => setTop(window.scrollY < 40);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const items = useOrder((s) => s.items);
  const count = Object.values(items).reduce((a, b) => a + b, 0);
  return (
    <header className={top ? "top" : ""}>
      <a className="brand" href="#fire"><strong>{brand.name}</strong></a>
      <Glide as="nav">
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={here === id ? "here" : ""}>{label}</a>
        ))}
      </Glide>
      <a className="btn on cart" href="#box" data-magnetic>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8zm4 0V6.5a3 3 0 0 1 6 0V8" /></svg>
        <span><Roll value={count} /><span className="unit"> {count === 1 ? "item" : "items"}</span> · ₹<Roll value={totalOf(items)} /></span>
      </a>
    </header>
  );
}