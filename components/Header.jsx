"use client";
import { useEffect, useState } from "react";
import { brand, totalOf } from "../lib/dishes";
import { useOrder } from "../lib/store";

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
  const items = useOrder((s) => s.items);
  const count = Object.values(items).reduce((a, b) => a + b, 0);
  return (
    <header>
      <a href="#fire"><strong>{brand.name}</strong></a>
      <nav>
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={here === id ? "here" : ""}>{label}</a>
        ))}
      </nav>
      <a className="btn on" href="#box">{count} {count === 1 ? "item" : "items"} · ₹{totalOf(items)}</a>
    </header>
  );
}
