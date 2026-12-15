import { describe, expect, it } from "vitest";
import { blockHeight, FONT_ASCENT, FONT_DESCENT, innerBox, LINE_HEIGHT, layoutText } from "@/lib/layout";

const seg = new Intl.Segmenter("vi", { granularity: "grapheme" });
const graphemes = (s: string) => [...seg.segment(s)].length;
const measure = (s: string, f: number) => graphemes(s) * f * 0.5;
const opts = { maxFontSize: 40, measure };

function expectFits(text: string, w: number, h: number) {
  const r = layoutText(text, w, h, opts);
  const inner = innerBox(w, h);
  for (const line of r.lines) expect(measure(line, r.fontSize)).toBeLessThanOrEqual(inner.w + 1e-9);
  expect(blockHeight(r.lines.length, r.fontSize)).toBeLessThanOrEqual(inner.h + 1e-9);
  return { r, inner };
}

describe("layoutText", () => {
  it("returns no lines for empty or blank text", () => {
    expect(layoutText("", 200, 100, opts).lines).toEqual([]);
    expect(layoutText("   \n ", 200, 100, opts).lines).toEqual([]);
  });

  it("keeps short text at the max font size", () => {
    const r = layoutText("HI", 400, 200, opts);
    expect(r.fontSize).toBe(40);
    expect(r.lines).toEqual(["HI"]);
    expect(r.lineHeight).toBeCloseTo(40 * LINE_HEIGHT);
  });

  it("wraps and shrinks long text to fit the box", () => {
    const { r, inner } = expectFits("MỘT CÂU RẤT DÀI ĐỂ THỬ XEM CHỮ CÓ TỰ XUỐNG DÒNG KHÔNG", 200, 120);
    expect(r.fontSize).toBeLessThan(40);
    expect(r.lines.length).toBeGreaterThan(1);
    expect(blockHeight(r.lines.length, r.fontSize)).toBeLessThanOrEqual(inner.h + 1e-9);
  });

  it("measures a text block from the top of stacked marks to the bottom of marks below", () => {
    expect(blockHeight(1, 100)).toBeCloseTo((FONT_ASCENT + FONT_DESCENT) * 100);
    expect(blockHeight(3, 100)).toBeCloseTo((2 * LINE_HEIGHT + FONT_ASCENT + FONT_DESCENT) * 100);
  });

  it("shrinks a single line until its stacked marks fit the box height", () => {
    const r = layoutText("Ổ", 1000, 60, opts);
    expect(blockHeight(1, r.fontSize)).toBeLessThanOrEqual(innerBox(1000, 60).h + 1e-9);
    expect(r.fontSize).toBeLessThan(40);
  });

  it("keeps the user's own line breaks", () => {
    expect(layoutText("A\nB", 400, 400, opts).lines).toEqual(["A", "B"]);
  });

  it("breaks a single very long word by character", () => {
    const { r } = expectFits("X".repeat(200), 200, 100);
    expect(r.lines.length).toBeGreaterThan(1);
    for (const line of r.lines) expect(line.length).toBeGreaterThan(0);
    expect(r.lines.join("")).toBe("X".repeat(200));
  });

  it("never splits a Vietnamese diacritic from its letter", () => {
    const text = "ỔNMÀỮNGẪUỔNMÀỮNGẪU".normalize("NFD");
    const r = layoutText(text, 60, 200, opts);
    expect(r.lines.length).toBeGreaterThan(1);
    for (const line of r.lines) expect(line).not.toMatch(/^\p{M}/u);
    expect(r.lines.join("")).toBe(text);
  });

  it("fits every word even when the caption needs a font size below one pixel", () => {
    const text = Array(300).fill("CHỮ").join("\n");
    const { r } = expectFits(text, 100, 40);
    expect(r.fontSize).toBeGreaterThan(0);
    expect(r.fontSize).toBeLessThan(1);
    expect(r.lines.join("\n")).toBe(text);
  });
});
