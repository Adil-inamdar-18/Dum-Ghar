"use client";
import { useEffect, useState } from "react";
import { brand } from "../lib/dishes";

export default function Intro() {
  const [done, setDone] = useState(false);
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 3000);
    return () => clearTimeout(t);
  }, []);
  if (done) return null;
  return (
    <div className={`intro ${skip ? "skip" : ""}`} onClick={() => setSkip(true)} onAnimationEnd={(e) => e.animationName === "lift" && setDone(true)}>
      <svg viewBox="0 0 120 110" width="160" aria-hidden="true">
        <path pathLength="1" d="M30 55 H90 C96 75 84 98 60 98 C36 98 24 75 30 55 Z" />
        <path pathLength="1" d="M26 55 H94" />
        <path pathLength="1" d="M46 42 C38 32 54 26 46 12" />
        <path pathLength="1" d="M62 42 C54 32 70 26 62 12" />
        <path pathLength="1" d="M78 42 C70 32 86 26 78 12" />
      </svg>
      <strong>{brand.name}</strong>
    </div>
  );
}
