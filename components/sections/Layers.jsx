"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { useInView, useSmoothScroll } from "../../lib/hooks";
import { parallax } from "../../lib/parallax";
import Sprinkle from "../Sprinkle";
import Glide from "../fx/Glide";

const steps = [
  { word: "Handi", line: "Hathaude se bani tambe ki handi, andar se kalai ki hui." },
  { word: "Gosht", line: "Sabse neeche dahi aur masale mein marinate kiya chicken." },
  { word: "Pyaaz", line: "Upar se sunhere, kurkure tale hue pyaaz." },
  { word: "Chawal", line: "Aadha paka lamba basmati, parat dar parat." },
  { word: "Kesar", line: "Kesar wala doodh, pudina aur ghee." },
  { word: "Dum", line: "Aate se dhakkan seal, neeche dheemi aanch." },
];

// Har parat ek hi object hai: pehle exploded jagah par, phir usi handi mein.
// box = handi image (1000x800) ke andar uski aakhri jagah [x, y, chaudai]; from = exploded view mein upar ki jagah
const parts = [
  { id: "gosht", box: [203, 196, 594], from: -170 },
  { id: "pyaaz", box: [195, 171, 603], from: -430 },
  { id: "chawal", box: [182, 148, 637], from: -720 },
  { id: "kesar", box: [182, 152, 635], from: -1010 },
  { id: "lid", box: [115, 76, 771], from: -1310 },
];
const ITEMS = parts.length;
// scroll: shuru mein exploded view, phir 5 parat, aakhir mein dum ka nazara
const START = 0.04, LENGTH = 0.82, REVEAL = 0.86;

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

// chingariyaan: dhakkan lagte hi chaaron taraf
const sparks = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  return { "--x": `${Math.cos(a) * (46 + (i % 3) * 9)}cqw`, "--y": `${Math.sin(a) * (24 + (i % 4) * 6) - 8}cqw`, animationDelay: `${0.1 + (i % 5) * 0.03}s` };
});
// bhaap ki latein: jagah, chaudai, dheeraj aur bahaav
const wisps = Array.from({ length: 14 }, (_, i) => ({
  left: `${20 + ((i * 37) % 62)}%`,
  width: `${7 + ((i * 5) % 8)}cqw`,
  "--drift": `${((i * 7) % 13) - 6}cqw`,
  animationDuration: `${3.2 + (i % 4) * 0.6}s`,
  animationDelay: `${((i * 9) % 14) * 0.26}s`,
}));

export default function Layers() {
  const pot = useRef(null);
  const title = useRef(null);
  const cast = useRef([]);
  const piece = useRef([]);
  // naap sirf screen badalne par lete hain; har frame naapne se scroll atakta hai
  const size = useRef(null);
  useEffect(() => {
    document.fonts?.ready.then(() => (size.current = null));
  }, []);
  const [{ shown, sealed }, setStage] = useState({ shown: 0, sealed: false });
  const [view, seen] = useInView("0px");

  const [ref, scrollTo] = useSmoothScroll((p) => {
    const u = clamp((p - START) / LENGTH) * ITEMS;
    const warm = smooth((p - REVEAL) / 0.11);
    const t = parts.map((_, i) => clamp(u - i));
    const el = pot.current;
    const stage = el.parentElement;
    const key = `${window.innerWidth}x${window.innerHeight}`;
    if (size.current?.key !== key) {
      const portrait = window.innerWidth / window.innerHeight < 1.25;
      const header = document.querySelector("header").offsetHeight;
      const reserve = portrait ? title.current.firstElementChild.offsetHeight : 0;
      size.current = {
        key,
        portrait,
        W: el.offsetWidth,
        vw: stage.clientWidth,
        room: stage.clientHeight - header - reserve - parseFloat(getComputedStyle(el).bottom) - 14,
        tag: piece.current[ITEMS - 1].lastElementChild.offsetWidth,
      };
    }
    const { portrait, W, vw, room, tag } = size.current;

    // t ka 86% safar, baaki 14% baithne ka halka jhatka
    const bump = t.map((v) => Math.sin(Math.PI * clamp((v - 0.86) / 0.14)));

    // har parat ki abhi ki jagah. Neeche wali handi mein jaaye to upar wali ek khaana neeche aati hai
    let drop = 0;
    let top = 0;
    parts.forEach((part, i) => {
      const lid = i === ITEMS - 1;
      const slot = part.from + drop;
      const [, y] = part.box;
      const a = clamp(t[i] / 0.86);
      const arc = Math.sin(Math.PI * a); // raaste ke beech mein sabse zyada, dono siron par zero
      const side = i % 2 ? 1 : -1;
      // apne utarne ka jhatka, aur upar wali parat ke girne se halka dabna
      const press = bump[i] * (lid ? 5 : 10) + (i < ITEMS - 2 ? bump[i + 1] * 7 : 0);
      const now = slot + (y - slot) * smooth(a) + press;
      if (lid) top = now;
      else drop += (part.from - parts[i + 1].from) * smooth(t[i]);
      // handi ke muh ke andar pahunchte hi roshni kam
      const inside = lid ? 0 : smooth((a - 0.6) / 0.4);

      const node = piece.current[i];
      node.style.setProperty("--dy", ((now - y) / 1000).toFixed(4));
      node.style.setProperty("--t", t[i].toFixed(3));
      node.style.setProperty("--in", inside.toFixed(3));
      const squash = lid ? 0 : bump[i];
      node.firstElementChild.style.transform =
        `perspective(250cqw) translateX(${(side * arc * 2.2).toFixed(2)}cqw) rotateX(${(arc * 16).toFixed(2)}deg) rotateZ(${(side * arc * 5).toFixed(2)}deg) ` +
        `scale(${(1 + arc * 0.05 + squash * 0.025).toFixed(4)}, ${(1 + arc * 0.05 - squash * 0.04).toFixed(4)})`;
      // neeche ki parat par parchhai, jo paas aate aate gehri hoti hai
      if (!lid) cast.current[i].style.opacity = (0.6 * smooth((a - 0.35) / 0.55) * (1 - smooth((t[i] - 0.9) / 0.1))).toFixed(3);
    });

    // poora dher screen mein aaye utna chhota; jaise jaise dher ghatta hai, camera paas aata hai
    // naam dikh rahe hon to itna hi bada karo ki daayein se na katein (phone par handi thodi baayein khisakti hai, CSS dekho)
    const slide = portrait && vw <= 520 ? 0.08 * vw : 0;
    const wide = Math.min(1, (vw / 2 + slide - tag - 6) / (0.48 * W + slide));
    const sideFit = wide + (1 - wide) * smooth((t[ITEMS - 1] - 0.4) / 0.5); // naam gayab hone ke baad hi bada
    const fit = Math.min(sideFit, room / (((800 - top) / 1000) * W));
    el.style.setProperty("--s", (fit * (1 + 0.05 * warm)).toFixed(4));
    el.style.setProperty("--handi", (1 - smooth(t[0] * 2)).toFixed(3));
    stage.style.setProperty("--warm", warm.toFixed(3));

    const next = { shown: Math.ceil(u - 0.02), sealed: u > ITEMS - 0.03 };
    setStage((old) => (old.shown === next.shown && old.sealed === next.sealed ? old : next));
  }, 0.6);

  const jump = (i) => scrollTo(i === ITEMS ? 1 : i ? START + (i / ITEMS) * LENGTH : 0);

  return (
    <section ref={ref} className="tall" style={{ height: "600vh" }}>
      <div ref={view} className={`sticky screen layers lattice ${sealed ? "dum" : ""} ${seen ? "" : "paused"}`} onPointerMove={parallax}>
        <div className="glow-scene" aria-hidden="true" />
        <div className="words" ref={title}>
          <h2 className="giant" key={shown}>{steps[shown].word}</h2>
          <p className="line" key={`line${shown}`}>{steps[shown].line}</p>
        </div>
        <Sprinkle />
        <div ref={pot} className={`pot ${sealed ? "sealed" : ""}`}>
          {sealed && <div className="aanch" aria-hidden="true" />}
          <img className="base" src="/art/layer0.webp" alt="Tambe ki handi" />
          <span className="tag" style={{ left: "98%", top: "56%", opacity: "var(--handi, 1)" }}><b>Handi</b></span>
          {parts.map((part, i) => {
            const [x, y, w] = part.box;
            const lid = i === ITEMS - 1;
            const place = { left: `${x / 10}%`, top: `${y / 8}%`, width: `${w / 10}%` };
            return (
              <Fragment key={part.id}>
                {!lid && <img ref={(el) => (cast.current[i] = el)} className="cast" src={`/art/x-${part.id}.webp`} alt="" style={{ ...place, zIndex: i * 2 + 2, opacity: 0 }} />}
                <div ref={(el) => (piece.current[i] = el)} className="piece" style={{ ...place, zIndex: lid ? 22 : i * 2 + 3, "--i": i }}>
                  <div className="bit">
                    <img src={`/art/x-${part.id}.webp`} alt="" />
                    {!lid && <i className="shade" style={{ maskImage: `url(/art/x-${part.id}.webp)`, WebkitMaskImage: `url(/art/x-${part.id}.webp)` }} />}
                  </div>
                  <span className="tag" style={{ left: `${((980 - x) / w) * 100}%`, top: "50%" }}><b>{lid ? "Dhakkan" : steps[i + 1].word}</b></span>
                </div>
              </Fragment>
            );
          })}
          {/* handi ka aage wala hissa: parat iske peeche se andar jaati hai */}
          <img className="rim" src="/art/handi-front.webp" alt="" />
          {sealed && (
            <div className="magic" aria-hidden="true">
              <i className="ring-glow" />
              <i className="ring-glow late" />
              {sparks.map((style, i) => <b key={i} style={style} />)}
              <div className="steam">{wisps.map((style, i) => <span key={i} style={style} />)}</div>
              <strong>Dum lag gaya!</strong>
            </div>
          )}
        </div>
        <Glide className="tabs">
          {steps.map((s, i) => (
            <button key={i} className={i === shown ? "on" : ""} onClick={() => jump(i)}>{s.word}</button>
          ))}
        </Glide>
      </div>
    </section>
  );
}