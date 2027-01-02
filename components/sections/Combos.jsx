"use client";
import { useSettle } from "../../lib/hooks";
import { catalog, combos } from "../../lib/dishes";
import AddButton from "../AddButton";
import Food from "../Food";

export default function Combos() {
  const section = useSettle(true);
  return (
    <section ref={section} id="combos" className="screen auto wood center">
      <h2>Combos</h2>
      <p>Poora khana ek saath, alag-alag lene se sasta.</p>
      <div className="cards">
        {combos.map((c) => {
          const full = c.parts.reduce((s, id) => s + catalog[id].price, 0);
          const count = c.parts.reduce((m, id) => ({ ...m, [id]: (m[id] || 0) + 1 }), {});
          return (
            <article key={c.id} className="card">
              <span className="corners" aria-hidden="true"><i /><i /><i /><i /></span>
              <div className="shot">
                <Food id={c.id} />
                <span className="vapour" aria-hidden="true"><i /><i /><i /></span>
                <span className="badge">₹{full - c.price} bachao</span>
              </div>
              <div className="body">
                <h3>{c.name}</h3>
                <p>{c.serves} {c.serves > 1 ? "logon" : "insaan"} ke liye</p>
                <ul>
                  {Object.entries(count).map(([id, q]) => (
                    <li key={id}><Food id={id} className="thumb" />{q} × {catalog[id].name}</li>
                  ))}
                </ul>
                <p className="price"><s>₹{full}</s> <b>₹{c.price}</b></p>
                <AddButton id={c.id} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}