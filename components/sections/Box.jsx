"use client";
import { useEffect, useState } from "react";
import { brand, catalog, totalOf } from "../../lib/dishes";
import { useOrder } from "../../lib/store";
import AddButton from "../AddButton";
import Food from "../Food";

export default function Box() {
  const { items, clear } = useOrder();
  const [form, setForm] = useState({ name: "", phone: "", address: "", way: "delivery", heat: "Medium" });
  const [sealed, setSealed] = useState(false);
  const [error, setError] = useState("");
  const rows = Object.entries(items);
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
    <section id="box" className="screen auto green split">
      <div className="boxwrap">
        <div className={`parcel ${sealed ? "sealed" : ""}`}>
          <div className={`inside ${rows.length > 6 ? "many" : ""}`}>
            {rows.map(([id, q]) => (
              <span key={id} className="tub"><Food id={id} /><b>{q}×</b></span>
            ))}
          </div>
          <div className="lid">{brand.name}</div>
          <div className="band" />
          <div className="seal">SEALED</div>
        </div>
      </div>
      <form className="bill" onSubmit={seal} noValidate>
        <h2>Your order</h2>
        {!rows.length && <p>Kuch nahi chuna abhi.</p>}
        <ul className="list">
          {rows.map(([id, q]) => (
            <li key={id}>
              <Food id={id} className="thumb" />
              <span>{catalog[id].name}<small>₹{catalog[id].price} × {q}</small></span>
              {!sealed && <AddButton id={id} label="+" />}
            </li>
          ))}
        </ul>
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
