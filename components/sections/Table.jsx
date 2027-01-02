"use client";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { catalog, dishes, single } from "../../lib/dishes";
import { useOrder } from "../../lib/store";
import { useSpin } from "../../lib/useSpin";
import Stage from "../three/Stage";
import { Dish, Floor } from "../three/Art";
import { Shine, Wood } from "../three/Wood";
import { Steam } from "../three/Embers";
import AddButton from "../AddButton";
import Food from "../Food";
import { ease } from "../../lib/motion";
import { reducedMotion, useSettle } from "../../lib/hooks";

// constant, warna har re-render par dish wapas upar chali jaati
const START = [0, 6, 4];

// garam parosi jaane wali cheezein (chaas, raita, meetha thanda)
const HOT = new Set([...dishes.map((d) => d.id), "salan", "kebab"]);
const spotWorld = new THREE.Vector3();

// Har dish upar se udkar apni jagah par aati hai
function Flying({ to, alone, children }) {
  const ref = useRef();
  useFrame((state, dt) => {
    const p = ref.current.position;
    const k = ease(dt, 2.5);
    if (Math.abs(to[0] - p.x) + Math.abs(to[1] - p.y) + Math.abs(to[2] - p.z) > 0.002) state.invalidate();
    p.x += (to[0] - p.x) * k;
    p.y += (to[1] - p.y) * k;
    p.z += (to[2] - p.z) * k;
    // low-key aur depth of field: saamne wali dish roshan aur saaf, peeche wali dheemi aur halki dhundhli
    const near = alone ? 1 : Math.min(1, Math.max(0, (ref.current.getWorldPosition(spotWorld).z + 2) / 4));
    const lit = 0.62 + 0.38 * near;
    ref.current.traverse((o) => {
      const soft = o.isSprite && o.material.userData.soft;
      if (!soft) return;
      soft.value = (1 - near) * 0.9;
      o.material.color.setRGB(lit, lit * 0.95, lit * 0.89, "srgb");
    });
  });
  return (
    <group ref={ref} position={START}>{children}</group>
  );
}

const TAU = Math.PI * 2;

// Hero ki tarah: lakdi aur dishes ek saath ghoomte hain.
// limit = radian per second, taaki table kabhi ek dum se na ghoome
function Spinner({ turn, limit, children }) {
  const ref = useRef();
  const angle = useRef(0);
  useFrame((state, dt) => {
    const rest = -turn.current - angle.current;
    if (Math.abs(rest) > 0.001) {
      const max = reducedMotion() ? Infinity : limit.current * Math.min(dt, 0.05);
      angle.current += Math.max(-max, Math.min(max, rest * ease(dt, 5)));
      state.invalidate();
    } else angle.current += rest;
    ref.current.rotation.y = angle.current;
  });
  return <group ref={ref}>{children}</group>;
}

// patli screen par poori table dikhe, kinare na katein
function Fit() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    // chaudi screen par table bada (1.22 tak), patli par chhota taaki kinare na katein
    camera.zoom = Math.min(1.22, size.width / size.height / 1.2);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return null;
}

// onTurn dene se drag chhodne par dish par aakar rukta hai
const noop = () => {};
const DRAG = 2.4; // haath se ghumate waqt
const GENTLE = 0.9; // dish add ya remove hone par

export default function Table() {
  const items = useOrder((s) => s.items);
  const section = useSettle(true);
  // table par sirf asli dishes aati hain: combo apni dishes mein khulta hai, offer apni base dish banta hai
  const onTable = [...new Set(Object.keys(items).flatMap((id) => catalog[id].parts ?? catalog[id].base ?? id))];
  // turn radian mein hai, isliye dishes kam-zyada hone se drag ki speed nahi badalti
  const step = TAU / (onTable.length > 1 ? onTable.length : 6);
  const snap = (v) => Math.round(v / step) * step;
  const { turn, set, handlers } = useSpin(noop, { px: 260, snap });
  const limit = useRef(DRAG);
  const before = useRef(onTable);

  // nayi dish dheere se saamne aati hai; hatane par table paas wali dish par tikta hai
  const key = onTable.join();
  useEffect(() => {
    const added = onTable.findIndex((id) => !before.current.includes(id));
    const changed = added !== -1 || before.current.length !== onTable.length;
    before.current = onTable;
    if (!changed) return;
    limit.current = GENTLE;
    if (added === -1) return set(snap(turn.current));
    const front = added * step;
    set(front + Math.round((turn.current - front) / TAU) * TAU);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const nudge = (dir) => {
    limit.current = DRAG;
    set(snap(turn.current) + dir * step);
  };
  const spot = (i) => {
    if (onTable.length === 1) return [0, 0.55, 0];
    const a = (i / onTable.length) * Math.PI * 2;
    return [Math.sin(a) * 2, 0.5, Math.cos(a) * 2];
  };
  const size = Math.min(2.5, 14 / Math.max(onTable.length, 4));

  return (
    <section id="table" ref={section} className="screen split wood">
      <Stage className="stage grab" camera={[0, 6.9, 7.6]} look={[0, -0.25, 0.45]} {...handlers} onPointerDown={(e) => { limit.current = DRAG; handlers.onPointerDown(e); }}>
        <Fit />
        {/* parchhai aur chamak ghoomti nahi: roshni ek hi taraf se aati hai */}
        <Shine kind="shadow" size={9.4} position={[0.1, -0.62, 0.2]} order={-6} />
        <Spinner turn={turn} limit={limit}>
          <Wood />
          <Floor name="wood" size={7.2} />
          {onTable.map((id, i) => (
            <Flying key={id} to={spot(i)} alone={onTable.length === 1}>
              <Shine kind="contact" size={size * 1.12} position={[0, 0.015 - spot(i)[1], 0]} order={-0.5} />
              <Dish name={id} width={size} position={[0, 0, 0]} />
              {HOT.has(id) && <Steam size={size} seed={i + 1} />}
            </Flying>
          ))}
        </Spinner>
        <Shine kind="dim" size={7.2} position={[0, 0.006, 0]} order={-0.85} />
        <Shine kind="light" size={5.4} position={[-0.4, 0.008, -0.3]} order={-0.8} />
      </Stage>
      <div className="arrows left">
        <button aria-label="Table baayein ghumao" onClick={() => nudge(-1)}>‹</button>
        <button aria-label="Table daayein ghumao" onClick={() => nudge(1)}>›</button>
      </div>
      <div className="side">
        <h2>Set your table</h2>
        <p>{onTable.length ? "Table ko pakad kar ghumao." : "Abhi table khali hai. Kuch add karo."}</p>
        <ul className="list menu">
          {single.map((d) => (
            <li key={d.id}>
              <Food id={d.id} className="thumb" />
              <span>{d.name}<small>₹{d.price}</small></span>
              <AddButton id={d.id} label="+" />
            </li>
          ))}
        </ul>
        <a className="btn on" href="#box">Order this table</a>
      </div>
    </section>
  );
}