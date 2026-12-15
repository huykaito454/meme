import { describe, expect, it } from "vitest";
import { applySuggestion, initialFields, PALETTE, randomSuggestion, resetField } from "@/lib/fields";
import { getTemplate } from "@/lib/templates";

const tpl = getTemplate("two-buttons")!;

describe("fields", () => {
  it("starts every field empty with the style's default color", () => {
    const fields = initialFields(tpl);
    expect(fields).toHaveLength(3);
    expect(fields.every((f) => f.text === "")).toBe(true);
    expect(fields.find((f) => f.id === "left")?.color).toBe("#111111");
    expect(fields.find((f) => f.id === "person")?.color).toBe("#FFFFFF");
  });

  it("gives each field its own copy of the configured box", () => {
    const [f] = initialFields(tpl);
    f.box.x = 0.9;
    expect(tpl.fields[0].box.x).toBe(0.05);
  });

  it("resets position and size but keeps the text and color", () => {
    const [f] = initialFields(tpl);
    const moved = { ...f, text: "Ngủ sớm", color: "#FF3B30", box: { ...f.box, x: 0.5 }, maxFontSize: 0.1 };
    const reset = resetField(tpl, moved);
    expect(reset.box).toEqual(tpl.fields[0].box);
    expect(reset.maxFontSize).toBe(tpl.fields[0].maxFontSize);
    expect(reset.text).toBe("Ngủ sớm");
    expect(reset.color).toBe("#FF3B30");
  });

  it("picks a suggestion with the given random source", () => {
    expect(randomSuggestion(tpl, () => 0)).toEqual(tpl.suggestions[0]);
    expect(randomSuggestion(tpl, () => 0.9999)).toEqual(tpl.suggestions.at(-1));
  });

  it("fills texts in field order and keeps everything else", () => {
    const fields = initialFields(tpl);
    fields[1] = { ...fields[1], color: "#FFE14D" };
    const filled = applySuggestion(fields, ["A", "B", ""]);
    expect(filled.map((f) => f.text)).toEqual(["A", "B", ""]);
    expect(filled[1].color).toBe("#FFE14D");
    expect(filled[0].box).toEqual(fields[0].box);
  });

  it("offers named colors", () => {
    expect(PALETTE.map((c) => c.value)).toContain("#FFFFFF");
    expect(PALETTE.every((c) => c.name.length > 0)).toBe(true);
  });
});
