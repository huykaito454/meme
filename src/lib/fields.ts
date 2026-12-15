import type { FieldState, TemplateDef, TextStyle } from "./types";

export const PALETTE: { value: string; name: string }[] = [
  { value: "#FFFFFF", name: "Trắng" },
  { value: "#111111", name: "Đen" },
  { value: "#FFE14D", name: "Vàng" },
  { value: "#FF3B30", name: "Đỏ" },
  { value: "#2F80ED", name: "Xanh dương" },
  { value: "#27AE60", name: "Xanh lá" },
];

export const defaultColor = (style: TextStyle) => (style === "outline" ? "#FFFFFF" : "#111111");

export function initialFields(tpl: TemplateDef): FieldState[] {
  return tpl.fields.map((f) => ({
    id: f.id,
    text: "",
    box: { ...f.box },
    style: f.style,
    align: f.align,
    maxFontSize: f.maxFontSize,
    color: defaultColor(f.style),
  }));
}

/** Puts the box and font size back to the template's defaults; keeps text and color. */
export function resetField(tpl: TemplateDef, field: FieldState): FieldState {
  const def = tpl.fields.find((f) => f.id === field.id);
  if (!def) return field;
  return { ...field, box: { ...def.box }, maxFontSize: def.maxFontSize };
}

export function randomSuggestion(tpl: TemplateDef, rand: () => number = Math.random): string[] {
  const i = Math.min(Math.floor(rand() * tpl.suggestions.length), tpl.suggestions.length - 1);
  return tpl.suggestions[i];
}

export function applySuggestion(fields: FieldState[], texts: string[]): FieldState[] {
  return fields.map((f, i) => ({ ...f, text: texts[i] ?? "" }));
}
