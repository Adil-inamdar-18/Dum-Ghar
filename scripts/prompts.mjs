// IMAGE_PROMPTS.md banata hai, lib/dishes.js se
import { writeFile } from "node:fs/promises";
import { catalog, combos, offers, single } from "../lib/dishes.js";

const style =
  "Photorealistic Indian restaurant food photography, freshly cooked, dark walnut wood table, soft warm window light from the left, shallow depth of field, 45 degree angle, natural colours, no text, no logo, no people, no hands.";

const row = (file, ratio, what) => `### ${file}\n\`\`\`\n${what}. ${style} Aspect ratio ${ratio}.\n\`\`\`\n`;
const list = (parts) =>
  Object.entries(parts.reduce((m, id) => ({ ...m, [id]: (m[id] || 0) + 1 }), {}))
    .map(([id, q]) => `${q} ${catalog[id].name}`)
    .join(", ");

const out = [
  "# Image prompts",
  "Har prompt se image banao aur diye gaye naam se `images-src/` mein rakho (png, jpg ya webp). Phir `npm run dev`.",
  "Pehle 11 dish photos banao: combos aur offers tab tak inhi se ban jayenge.",
  "## Dishes",
  ...single.map((d) => row(`${d.id}.png`, "4:3", d.shot)),
  "## Combos",
  ...combos.map((c) => row(`${c.id}.png`, "4:3", `A complete meal spread for ${c.serves}, all visible on one table, exactly these items: ${list(c.parts)}`)),
  "## Offers",
  ...offers.map((o) => row(`${o.id}.png`, "3:4", `${catalog[o.base].shot}, centred, generous dark empty space at the top, ${o.mood} mood`)),
];
await writeFile("IMAGE_PROMPTS.md", out.join("\n\n"));
console.log("IMAGE_PROMPTS.md likh di");
