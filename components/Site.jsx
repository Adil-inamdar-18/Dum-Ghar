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