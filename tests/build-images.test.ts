import { copyFile, mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildImages } from "../scripts/build-images.mjs";

describe("buildImages", () => {
  const fixtureIds = ["distracted-boyfriend", "this-is-fine", "two-buttons"];
  let workspace: string;
  let out: string;
  let ids: string[];

  beforeAll(async () => {
    workspace = await mkdtemp(join(tmpdir(), "meme-img-"));
    const src = join(workspace, "templates");
    out = join(workspace, "out");
    await mkdir(src);
    await Promise.all(fixtureIds.map((id) => copyFile(join("templates", `${id}.png`), join(src, `${id}.png`))));
    ids = await buildImages(src, out);
  });

  afterAll(async () => {
    if (workspace) await rm(workspace, { recursive: true, force: true });
  });

  it("produces one entry per PNG template", () => {
    expect(ids).toEqual(fixtureIds);
  });

  it("keeps the full-size WebP at the original dimensions", async () => {
    const m = await sharp(join(out, "two-buttons.webp")).metadata();
    expect(m.format).toBe("webp");
    expect([m.width, m.height]).toEqual([1122, 1402]);
  });

  it("makes a small 400px thumbnail", async () => {
    const file = join(out, "two-buttons-thumb.webp");
    const m = await sharp(file).metadata();
    expect(m.width).toBe(400);
    expect((await stat(file)).size).toBeLessThan(60 * 1024);
  });

  it("makes a 1200px JPEG for link previews", async () => {
    const m = await sharp(join(out, "two-buttons-og.jpg")).metadata();
    expect(m.format).toBe("jpeg");
    expect(m.width).toBe(1200);
  });
});
