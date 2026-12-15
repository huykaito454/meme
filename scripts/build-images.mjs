// Turns every templates/<id>.png into the web images the site serves:
//   <id>.webp        full size, used by the editor and for export
//   <id>-thumb.webp  400px wide, used by the home grid
//   <id>-og.jpg      1200px wide, used as the link preview image
import { mkdir, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

async function isFresh(src, dest) {
  try {
    const [s, d] = await Promise.all([stat(src), stat(dest)]);
    return d.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
}

export async function buildImages(srcDir, outDir) {
  await mkdir(outDir, { recursive: true });
  const ids = (await readdir(srcDir))
    .filter((f) => f.toLowerCase().endsWith(".png"))
    .map((f) => f.slice(0, -4))
    .sort();

  for (const id of ids) {
    const src = join(srcDir, `${id}.png`);
    const outputs = [
      [`${id}.webp`, (img) => img.webp({ quality: 90 })],
      [`${id}-thumb.webp`, (img) => img.resize({ width: 400 }).webp({ quality: 80 })],
      [`${id}-og.jpg`, (img) => img.resize({ width: 1200 }).jpeg({ quality: 82, mozjpeg: true })],
    ];
    for (const [name, transform] of outputs) {
      const dest = join(outDir, name);
      if (await isFresh(src, dest)) continue;
      await transform(sharp(src)).toFile(dest);
    }
  }
  return ids;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = await buildImages("templates", "public/templates");
  console.log(`images: ${ids.length} template(s) ready in public/templates`);
}
