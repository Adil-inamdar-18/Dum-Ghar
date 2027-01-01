"use client";
import { useEffect, useRef, useState } from "react";

const TIME = 900;

// Dabaye rakhne par hi kaam hota hai, galti se cart khali na ho
export default function HoldButton({ onConfirm, children, className = "" }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);
  const stop = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  const start = () => {
    stop();
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onConfirm();
    }, TIME);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const key = (e) => e.key === " " || e.key === "Enter";
  return (
    <button
      type="button"
      className={`${className} hold-btn ${holding ? "holding" : ""}`}
      style={{ "--hold-time": `${TIME}ms` }}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (key(e)) { e.preventDefault(); if (!e.repeat) start(); } }}
      onKeyUp={(e) => key(e) && stop()}
      // screen reader ka activate (bina pointer/keyboard) seedha chalta hai
      onClick={(e) => e.detail === 0 && onConfirm()}
    >
      <span>{children}</span>
    </button>
  );
}