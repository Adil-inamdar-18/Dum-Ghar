"use client";
import { useScrollSteps } from "../../lib/hooks";
import { parallax } from "../../lib/parallax";
import Sprinkle from "../Sprinkle";

const steps = [
  { word: "Handi", line: "Hathaude se bani tambe ki handi, andar se kalai ki hui." },
  { word: "Gosht", line: "Sabse neeche dahi aur masale mein marinate kiya chicken." },
  { word: "Pyaaz", line: "Upar se sunhere, kurkure tale hue pyaaz." },
  { word: "Chawal", line: "Aadha paka lamba basmati, parat dar parat." },
  { word: "Kesar", line: "Kesar wala doodh, pudina aur ghee." },
  { word: "Dum", line: "Aate se dhakkan seal, neeche dheemi aanch." },
];

export default function Layers() {
  const [ref, step, jump] = useScrollSteps(steps.length);
  return (
    <section ref={ref} className="tall" style={{ height: "500vh" }}>
      <div className={`sticky screen layers lattice ${step === steps.length - 1 ? "dum" : ""}`} onPointerMove={parallax}>
        <h2 className="giant" key={steps[step].word}>{steps[step].word}</h2>
        <Sprinkle />
        <div className="pot">
          {steps.map((s, i) => (
            <img key={s.word} src={`/art/layer${i}.webp`} alt={i === step ? s.line : ""} className={i <= step ? "on" : ""} />
          ))}
        </div>
        <p className="line">{steps[step].line}</p>
        <div className="tabs">
          {steps.map((s, i) => (
            <button key={s.word} className={i === step ? "on" : ""} onClick={() => jump(i)}>{s.word}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
