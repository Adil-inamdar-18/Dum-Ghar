"use client";
import { useEffect } from "react";
import { pointerFx } from "../lib/fx";
import Intro from "./Intro";
import Header from "./Header";
import Fire from "./sections/Fire";
import Table from "./sections/Table";
import Layers from "./sections/Layers";
import MenuBook from "./sections/MenuBook";
import Combos from "./sections/Combos";
import Box from "./sections/Box";
import Offers from "./sections/Offers";
import Last from "./sections/Last";

export default function Site() {
  useEffect(pointerFx, []);
  // screen se door wale sections ke lagataar animation ruke rehte hain (fx.css: [data-off])
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.target.toggleAttribute("data-off", !e.isIntersecting)), { rootMargin: "120px" });
    document.querySelectorAll("main > section, footer").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <>
      <Intro />
      <Header />
      <main>
        <Fire />
        <Table />
        <Layers />
        <MenuBook />
        <Combos />
        <Box />
        <Offers />
      </main>
      <Last />
    </>
  );
}