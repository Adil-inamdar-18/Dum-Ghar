"use client";
import { useEffect, useState } from "react";
import { brand, catalog, totalOf } from "../../lib/dishes";
import { useOrder } from "../../lib/store";
import Food from "../Food";
import { useSettle } from "../../lib/hooks";

export default function Box() {
  const section = useSettle();
  const { items, clear, add, remove } = useOrder();
  const [form, setForm] = useState({ name: "", phone: "", address: "", way: "delivery", heat: "Medium" });
  const [sealed, setSealed] = useState(false);
  const [error, setError] = useState("");
  const rows = Object.entries(items);
  // jitni dishes, utne khaane: dibbe mein hamesha sab samaa jaayein
  const n = rows.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5;
  const grid = { "--cols": cols, "--mcols": Math.min(cols, 3), "--rows": Math.ceil(n / cols) || 1 };
  // order badla to box phir khul jaye
  useEffect(() => setSealed(false), [items]);
  const field = (key) => ({ value: form[key], disabled: sealed, onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const seal = (e) => {
    e.preventDefault();
    if (!rows.length) return setError("Box khali hai. Pehle kuch add karo.");
    if (!form.name.trim()) return setError("Apna naam likho.");
    if (!/^\d{10}$/.test(form.phone)) return setError("10 digit ka phone number likho.");
    if (form.way === "delivery" && !form.address.trim()) return setError("Delivery address likho.");
    setError("");
    setSealed(true);
  };
  const reset = () => {
    clear();
    setSealed(false);
  };

  return (
    <section ref={section} id="box" className="screen auto green split">
      <div className="boxwrap">
        <div className={`parcel ${sealed ? "sealed" : ""}`}>
          <ul className="inside" style={grid} inert={sealed}>
            {rows.map(([id, q]) => (
              <li key={id} className="tub">
                <Food id={id} />
                <span className="name">{catalog[id].name}</span>
                <div className="step">
                  <button type="button" aria-label={`${catalog[id].name} ek kam karo`} onClick={() => remove(id)}>−</button>
                  <b>{q}</b>
                  <button type="button" aria-label={`${catalog[id].name} add karo`} onClick={() => add(id)}>+</button>
                </div>
                <small>₹{catalog[id].price * q}</small>
              </li>
            ))}
          </ul>
          {!n && <p className="empty">Dibba khali hai. Kuch add karo.</p>}
          <div className="lid">{brand.name}</div>
          <div className="band" />
          <div className="seal">SEALED</div>
        </div>
      </div>
      <form className="bill" onSubmit={seal} noValidate>
        <h2>Your order</h2>
        <h3>Total: ₹{totalOf(items)}</h3>
        <input placeholder="Naam" aria-label="Naam" autoComplete="name" {...field("name")} />
        <input placeholder="Phone" aria-label="Phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} {...field("phone")} />
        <select aria-label="Delivery ya pickup" {...field("way")}>
          <option value="delivery">Ghar par delivery</option>
          <option value="pickup">Main pickup karunga/karungi</option>
        </select>
        {form.way === "delivery" && <input placeholder="Address" aria-label="Address" {...field("address")} />}
        <select aria-label="Teekha" {...field("heat")}>
          <option>Mild</option>
          <option>Medium</option>
          <option>Teekha</option>
        </select>
        {error && <p role="alert" className="error">{error}</p>}
        {sealed ? (
          <>
            <p role="status"><b>Box seal ho gaya.</b></p>
            <button type="button" className="btn ink on" onClick={reset}>Naya order</button>
          </>
        ) : (
          <button className="btn ink on">Seal my order</button>
        )}
        <small>Demo hai: koi order ya payment nahi hota.</small>
      </form>
    </section>
  );
}