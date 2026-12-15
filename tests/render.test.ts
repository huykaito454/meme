import { describe, expect, it } from "vitest";
import { initialFields } from "@/lib/fields";
import { FONT_ASCENT, FONT_DESCENT } from "@/lib/layout";
import { drawMeme } from "@/lib/render";
import { getTemplate } from "@/lib/templates";
import type { FieldState, TemplateDef } from "@/lib/types";

type Call = { op: string; args: unknown[] };
const seg = new Intl.Segmenter("vi", { granularity: "grapheme" });

/** A stand-in 2D context that records the drawing calls. */
function fakeCtx() {
  const calls: Call[] = [];
  const rec = (op: string) => (...args: unknown[]) => void calls.push({ op, args });
  let scale = 1;
  const ctx = {
    font: "10px sans-serif",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "miter",
    textAlign: "start",
    textBaseline: "alphabetic",
    measureText(text: string) {
      const size = parseFloat(this.font);
      return { width: [...seg.segment(text)].length * size * 0.5 };
    },
    drawImage: rec("drawImage"),
    save: rec("save"),
    restore() {
      scale = 1;
      rec("restore")();
    },
    scale(x: number) {
      scale *= x;
    },
    beginPath: rec("beginPath"),
    rect: rec("rect"),
    clip: rec("clip"),
    fillText(text: string, x: number, y: number) {
      calls.push({ op: "fillText", args: [text, x * scale, y * scale, parseFloat(this.font) * scale, this.textBaseline] });
    },
    strokeText: rec("strokeText"),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

function draw(tpl: TemplateDef, fields: FieldState[], scale: number) {
  const { ctx, calls } = fakeCtx();
  drawMeme(ctx, {} as CanvasImageSource, tpl, fields, scale);
  return calls;
}

const fine = getTemplate("this-is-fine")!;
const withText = (tpl: TemplateDef, ...texts: string[]) =>
  initialFields(tpl).map((f, i) => ({ ...f, text: texts[i] ?? "" }));

describe("drawMeme", () => {
  it("draws the image covering the whole canvas", () => {
    const [first] = draw(fine, withText(fine), 0.5);
    expect(first.op).toBe("drawImage");
    expect(first.args.slice(1)).toEqual([0, 0, 1254 * 0.5, 1254 * 0.5]);
  });

  it("draws nothing for empty fields", () => {
    expect(draw(fine, withText(fine, "  "), 1).some((c) => c.op === "fillText")).toBe(false);
  });

  it("upper-cases Vietnamese text and keeps it inside its box", () => {
    const fills = draw(fine, withText(fine, "ổn mà"), 0.5).filter((c) => c.op === "fillText");
    expect(fills.map((c) => c.args[0])).toEqual(["ỔN MÀ"]);
    const x = fills[0].args[1] as number;
    expect(x).toBeGreaterThanOrEqual(0.5 * 1254 * 0.5);
    expect(x).toBeLessThanOrEqual(0.92 * 1254 * 0.5);
  });

  it("draws the entire long Vietnamese caption with matching preview and export layouts", () => {
    const tpl = getTemplate("two-buttons")!;
    const caption = Array(120).fill("ỔN ỮẪ NGỪỴ").join(" ");
    const fields = withText(tpl, caption);
    const at = (scale: number) =>
      draw(tpl, fields, scale).filter((c) => c.op === "fillText").map((c) => c.args as [string, number, number, number]);
    const full = at(1);
    const previewScale = 0.37;
    const preview = at(previewScale);
    expect(full.map(([line]) => line).join(" ")).toBe(caption);
    expect(preview.map(([line]) => line)).toEqual(full.map(([line]) => line));
    preview.forEach(([, x, y, fontSize], i) => {
      expect(x).toBeCloseTo(full[i][1] * previewScale);
      expect(y).toBeCloseTo(full[i][2] * previewScale);
      expect(fontSize).toBeCloseTo(full[i][3] * previewScale);
    });
    const { y, h } = fields[0].box;
    const first = full[0];
    const last = full[full.length - 1];
    expect(first[2] - FONT_ASCENT * first[3]).toBeGreaterThanOrEqual(y * tpl.height);
    expect(last[2] + FONT_DESCENT * last[3]).toBeLessThanOrEqual((y + h) * tpl.height);
  });

  it("outlines outline-style text before filling it", () => {
    const tpl = getTemplate("two-buttons")!;
    const ops = draw(tpl, withText(tpl, "", "", "Tôi"), 1).map((c) => c.op);
    const stroke = ops.indexOf("strokeText");
    expect(stroke).toBeGreaterThan(-1);
    expect(stroke).toBeLessThan(ops.indexOf("fillText"));
  });

  it("does not outline plain-style text", () => {
    expect(draw(fine, withText(fine, "ổn"), 1).some((c) => c.op === "strokeText")).toBe(false);
  });

  it("clips each field with text to its box", () => {
    const tpl = getTemplate("two-buttons")!;
    const ops = draw(tpl, withText(tpl, "A", "B", ""), 1).map((c) => c.op);
    for (const op of ["save", "clip", "restore"]) {
      expect(ops.filter((o) => o === op)).toHaveLength(2);
    }
  });

  it("keeps stacked Vietnamese marks on the first line inside the box", () => {
    const tpl = getTemplate("two-buttons")!;
    const fills = draw(tpl, withText(tpl, "ỔN ỮẪ\nNGỪỴ"), 1).filter((c) => c.op === "fillText");
    const top = 0.235 * tpl.height;
    const bottom = (0.235 + 0.115) * tpl.height;
    expect(fills).toHaveLength(2);
    for (const c of fills) expect(c.args[4]).toBe("alphabetic");
    const [first, last] = [fills[0].args, fills[1].args];
    expect((first[2] as number) - FONT_ASCENT * (first[3] as number)).toBeGreaterThanOrEqual(top - 0.5);
    expect((last[2] as number) + FONT_DESCENT * (last[3] as number)).toBeLessThanOrEqual(bottom + 0.5);
  });
});
