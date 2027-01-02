"use client";
import { useEffect, useRef, useState } from "react";
import Roll from "../fx/Roll";
import Segment from "../fx/Segment";
import HoldButton from "../fx/HoldButton";
import { brand, catalog, totalOf } from "../../lib/dishes";
import { useOrder } from "../../lib/store";
import Food from "../Food";
import { useSettle } from "../../lib/hooks";

// thandi cheezon par bhaap nahi
const COLD = new Set(["chaas", "raita", "phirni", "tukda"]);

export default function Box() {
  const section = useSettle(true);
  const { items, clear, add, remove } = useOrder();
  const [form, setForm] = useState({ name: "", phone: "", address: "", way: "delivery", heat: "Medium" });
  const [sealed, setSealed] = useState(false);
  const [error, setError] = useState("");
  const [sealing, setSealing] = useState(false);
  const timer = useRef(null);
  const rows = Object.entries(items);
  // jitni dishes, utne khaane: dibbe mein hamesha sab samaa jaayein
  const n = rows.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5;
  const grid = { "--cols": cols, "--mcols": Math.min(cols, 3), "--rows": Math.ceil(n / cols) || 1 };
  // order badla to box phir khul jaye
  useEffect(() => {
    clearTimeout(timer.current);
    setSealing(false);
    setSealed(false);
  }, [items]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const field = (key) => ({ value: form[key], disabled: sealed || sealing, onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const seal = (e) => {
    e.preventDefault();
    if (sealing || sealed) return;
    if (!rows.length) return setError("Box khali hai. Pehle kuch add karo.");
    if (!form.name.trim()) return setError("Apna naam likho.");
    if (!/^\d{10}$/.test(form.phone)) return setError("10 digit ka phone number likho.");
    if (form.way === "delivery" && !form.address.trim()) return setError("Delivery address likho.");
    setError("");
    // button pehle progress banta hai, phir dibba seal hota hai
    setSealing(true);
    timer.current = setTimeout(() => {
      setSealing(false);
      setSealed(true);
    }, 1100);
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
                {!COLD.has(catalog[id].base ?? id) && <span className="vapour" aria-hidden="true"><i /><i /><i /></span>}
                <span className="name">{catalog[id].name}</span>
                <div className="step">
                  <button type="button" aria-label={`${catalog[id].name} ek kam karo`} onClick={() => remove(id)}>−</button>
                  <b>{q}</b>
                  <button type="button" aria-label={`${catalog[id].name} add karo`} onClick={() => add(id)}>+</button>
                </div>
                <small>₹<Roll value={catalog[id].price * q} /></small>
              </li>
            ))}
          </ul>
          <span className="corners" aria-hidden="true"><i /><i /><i /><i /></span>
          {!n && <p className="empty">Dibba khali hai. Kuch add karo.</p>}
          <div className="lid">{brand.name}</div>
          <div className="band" />
          <div className="seal">SEALED</div>
        </div>
      </div>
      <form className="bill" onSubmit={seal} noValidate>
        <span className="corners" aria-hidden="true"><i /><i /><i /><i /></span>
        <h2>Your order</h2>
        <h3>Total: ₹<Roll value={totalOf(items)} /></h3>
        <input placeholder="Naam" aria-label="Naam" autoComplete="name" {...field("name")} />
        <input placeholder="Phone" aria-label="Phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} {...field("phone")} />
        <Segment label="Delivery ya pickup" value={form.way} disabled={sealed || sealing} onChange={(way) => setForm({ ...form, way })} options={[["delivery", "Ghar par delivery"], ["pickup", "Main pickup"]]} />
        {form.way === "delivery" && <input placeholder="Address" aria-label="Address" {...field("address")} />}
        <Segment label="Teekha" value={form.heat} disabled={sealed || sealing} onChange={(heat) => setForm({ ...form, heat })} options={["Mild", "Medium", "Teekha"].map((h) => [h, h])} />
        {error && <p role="alert" className="error">{error}</p>}
        {sealed ? (
          <>
            <p role="status"><b>Box seal ho gaya.</b></p>
            <HoldButton className="btn ink on" onConfirm={reset}>Naya order (dabaye rakho)</HoldButton>
          </>
        ) : (
          <button className={`btn ink on progress-btn ${sealing ? "busy" : ""}`} aria-busy={sealing} data-magnetic><span>{sealing ? "Seal ho raha hai…" : "Seal my order"}</span></button>
        )}
        <small>Demo hai: koi order ya payment nahi hota.</small>
      </form>
    </section>
  );
}