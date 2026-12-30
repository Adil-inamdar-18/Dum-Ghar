// images-src/<id>.(png|jpg|jpeg|webp) -> public/images/<id>.webp, plus lib/photos.json
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

await mkdir("public/images", { recursive: true });
await mkdir("images-src", { recursive: true });

for (const file of await readdir("images-src")) {
  if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
  const id = path.parse(file).name.toLowerCase();
  try {
    await sharp(path.join("images-src", file))
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(`public/images/${id}.webp`);
  } catch (error) {
    // ek kharab file poora build na roke
    console.warn(`Skip ${file}: ${error.message}`);
  }
}

const ids = (await readdir("public/images")).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)).sort();
await writeFile("lib/photos.json", JSON.stringify(ids) + "\n");
console.log(`Photos ready: ${ids.length}`);
