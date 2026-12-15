import { existsSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { PEOPLE } from "@/lib/people";
import { getTemplate, imageSrc, ogSrc, TEMPLATES, thumbSrc } from "@/lib/templates";

const EMOJI = /\p{Extended_Pictographic}/u;

describe("template config", () => {
  it("looks templates up by id", () => {
    expect(getTemplate("two-buttons")?.fields.length).toBe(3);
    expect(getTemplate("nope")).toBeUndefined();
  });

  it("derives image paths from the id", () => {
    expect(imageSrc("this-is-fine")).toBe("/templates/this-is-fine.webp");
    expect(thumbSrc("this-is-fine")).toBe("/templates/this-is-fine-thumb.webp");
    expect(ogSrc("this-is-fine")).toBe("/templates/this-is-fine-og.jpg");
  });

  it("has unique template ids", () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has equally sized collections for all registered people", () => {
    const counts = PEOPLE.map(({ id }) => TEMPLATES.filter(({ person }) => person === id).length);

    expect(counts[0]).toBeGreaterThan(0);
    expect(new Set(counts).size).toBe(1);
    expect(counts.reduce((total, count) => total + count, 0)).toBe(TEMPLATES.length);
  });

  describe.each(TEMPLATES.map((t) => [t.id, t] as const))("%s", (_id, tpl) => {
    it("keeps every text box inside the image", () => {
      for (const { box } of tpl.fields) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.w).toBeLessThanOrEqual(1);
        expect(box.y + box.h).toBeLessThanOrEqual(1);
      }
    });

    it("has unique field ids", () => {
      const ids = tpl.fields.map((f) => f.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("has at least 6 suggestions, one string per field", () => {
      expect(tpl.suggestions.length).toBeGreaterThanOrEqual(6);
      for (const s of tpl.suggestions) expect(s).toHaveLength(tpl.fields.length);
    });

    it("uses no emoji in any visible text", () => {
      const texts = [
        tpl.name,
        ...tpl.fields.flatMap((f) => [f.label, f.placeholder]),
        ...tpl.suggestions.flat(),
      ];
      for (const t of texts) expect(t).not.toMatch(EMOJI);
    });

    it("matches the dimensions of its source PNG", async () => {
      const file = `templates/${tpl.id}.png`;
      expect(existsSync(file)).toBe(true);
      const m = await sharp(file).metadata();
      expect([m.width, m.height]).toEqual([tpl.width, tpl.height]);
    });
  });
});
