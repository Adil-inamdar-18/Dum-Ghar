"use client";
import { useEffect, useRef, useState } from "react";
import { brand, dishes, sides, sweets } from "../../lib/dishes";
import AddButton from "../AddButton";
import Food from "../Food";

const chapters = [
  { title: "Biryani", note: "Har handi order par dum hoti hai", list: dishes },
  { title: "Saath mein", note: "Raita, salan aur grill", list: sides },
  { title: "Meetha aur thanda", note: "Khane ke baad", list: sweets },
];

export default function MenuBook() {
  const section = useRef(null);
  const scroller = useRef(null);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const { title, note, list } = chapters[page];

  // Aadha section dikhe to khulo; poora screen se bahar jaaye tabhi band ho.
  // Beech mein cover apni jagah nahi badalta, chahe scroll kitna bhi hile.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.5) setOpen(true);
        else if (!e.isIntersecting) setOpen(false);
      },
      { threshold: [0, 0.5] }
    );
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    scroller.current.scrollTop = 0;
  }, [page]);

  return (
    <section id="menu" ref={section} className="menu green">
      <div className={`book ${open ? "open" : ""}`}>
        <div className="page" inert={!open}>
          <div className="chips" role="tablist" aria-label="Menu categories">
            {chapters.map((c, i) => (
              <button key={c.title} role="tab" aria-selected={i === page} className={`btn ink ${i === page ? "on" : ""}`} onClick={() => setPage(i)}>{c.title}</button>
            ))}
          </div>
          <div className="heading">
            <h2>{title}</h2>
            <p>{note}</p>
          </div>
          <ul className="dishes" ref={scroller}>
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
          <button className="close" onClick={() => setOpen(false)}>Cover band karo</button>
        </div>
        <button className="cover" onClick={() => setOpen(true)} inert={open} aria-label="Menu kholo">
          <span className="face front">
            <strong>{brand.name}</strong>
            <small>Menu kholne ke liye tap karo</small>
          </span>
          <span className="face back" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
