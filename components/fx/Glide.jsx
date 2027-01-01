"use client";
import { useEffect, useLayoutEffect, useRef } from "react";

const ACTIVE = ":scope > .on, :scope > .here, :scope > [aria-selected='true'], :scope > [aria-pressed='true']";

// Tabs ka pill/underline ek button se doosre tak phisalta hai. Jagah CSS vars mein (fx.css dekho)
export default function Glide({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const place = () => {
    const box = ref.current;
    if (!box) return;
    const el = box.querySelector(ACTIVE);
    box.dataset.glide = el ? "on" : "off";
    if (!el) return;
    box.style.setProperty("--gx", `${el.offsetLeft}px`);
    box.style.setProperty("--gy", `${el.offsetTop}px`);
    box.style.setProperty("--gw", `${el.offsetWidth}px`);
    box.style.setProperty("--gh", `${el.offsetHeight}px`);
  };
  useLayoutEffect(place);
  useEffect(() => {
    const ro = new ResizeObserver(place);
    ro.observe(ref.current);
    [...ref.current.children].forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);
  return <Tag ref={ref} className={`glide ${className}`} {...rest}>{children}</Tag>;
}