"use client";
import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { dishes } from "../../lib/dishes";
import { useSpin } from "../../lib/useSpin";
import { parallax } from "../../lib/parallax";
import { ease } from "../../lib/motion";
import Stage from "../three/Stage";
import { Dish, Floor } from "../three/Art";
import { Shine } from "../three/Wood";
import { Glow, Smoke, Sparks } from "../three/Embers";
import AddButton from "../AddButton";
import Sprinkle from "../Sprinkle";
import Glide from "../fx/Glide";

const STEP = (Math.PI * 2) / dishes.length;
const wrap = (n) => ((n % dishes.length) + dishes.length) % dishes.length;

function Carousel({ turn }) {
  const ring = useRef();
  const pots = useRef([]);
  const angle = useRef(0);
  const narrow = useThree((s) => s.size.width < s.size.height * 1.1);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [invalidate, narrow]);
  useFrame((state, dt) => {
    const rest = -turn.current * STEP - angle.current;
    if (Math.abs(rest) > 0.001) {
      angle.current += rest * ease(dt, 6);
      state.invalidate();
    } else angle.current += rest;
    ring.current.rotation.y = angle.current;
    pots.current.forEach((p, i) => {
      const a = i * STEP + angle.current;
      p.position.set(Math.sin(a) * 2.75, 0.55, Math.cos(a) * 2.75);
      // depth of field: peeche wali handiyan halki dhundhli (mipmap bias)
      const soft = Math.max(0, (0.35 - Math.cos(a)) * 1.25);
      // low-key: saamne wali handi par roshni, peeche wali andhere mein
      const lit = 0.5 + 0.5 * Math.pow((Math.cos(a) + 1) / 2, 1.5);
      p.traverse((o) => {
        if (!o.isSprite) return;
        o.material.color.setRGB(lit, lit * 0.95, lit * 0.9, "srgb");
        if (o.material.userData.soft) o.material.userData.soft.value = soft;
      });
    });
  });
  return (
    <group scale={narrow ? 0.82 : 1}>
      <Shine kind="halo" size={10} position={[0, -0.35, 0.3]} order={-6} />
      <group ref={ring}>
        <Floor name="angeethi" size={8.6} />
        <Glow size={8.6} />
      </group>
      {dishes.map((d, i) => (
        <group key={d.id} ref={(el) => (pots.current[i] = el)}>
          <Shine kind="contact" size={2.7} position={[0, -0.53, 0]} order={-0.5} />
          <Dish name={d.id} width={3} position={[0, 0, 0]} />
        </group>
      ))}
      <Smoke />
      <Sparks />
    </group>
  );
}

export default function Fire() {
  const [active, setActive] = useState(0);
  const { turn, set, handlers } = useSpin((v) => setActive(wrap(Math.round(v))));
  const pick = (i) => {
    let diff = wrap(i - active);
    if (diff > dishes.length / 2) diff -= dishes.length;
    set(Math.round(turn.current) + diff);
  };
  const dish = dishes[active];

  return (
    <section id="fire" className="screen hero-fire lattice" style={{ backgroundColor: dish.floor }} onPointerMove={parallax}>
      <Sprinkle />
      <div className="copy">
        <div className="swap" key={dish.id}>
          <h1>{dish.name.replace(/ (Dum|Biryani|Handi)$/, "")}<br />{dish.id === "veg" ? "biryani" : "dum biryani"}</h1>
          <p>{dish.desc}</p>
        </div>
        <div className="actions">
          <AddButton id={dish.id} label={`Add for ₹${dish.price}`} />
          <a className="link" href="#menu">See the menu</a>
        </div>
      </div>
      <div className="scene-word" key={`word-${dish.id}`} aria-hidden="true">{dish.name.replace(/ (Dum|Biryani|Handi)$/, "")}</div>
      <Stage className="ring grab" look={[0, 0, 0.3]} {...handlers}>
        <Carousel turn={turn} />
      </Stage>
      <Glide className="tabs">
        {dishes.map((d, i) => (
          <button key={d.id} className={i === active ? "on" : ""} onClick={() => pick(i)}>{d.name.replace(" Dum", "").replace(" Biryani", "").replace(" Handi", "")}</button>
        ))}
      </Glide>
      <div className="arrows">
        <button aria-label="Pichhli dish" onClick={() => set(Math.round(turn.current) - 1)}>‹</button>
        <button aria-label="Agli dish" onClick={() => set(Math.round(turn.current) + 1)}>›</button>
      </div>
    </section>
  );
}