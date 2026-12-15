import type { PersonId } from "./people";

export type TextStyle = "outline" | "plain";
export type Align = "left" | "center" | "right";

/** Position and size as ratios (0–1) of the image, or pixels where noted. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FieldDef {
  id: string;
  label: string;
  box: Box;
  style: TextStyle;
  align: Align;
  placeholder: string;
  /** Largest font size, as a ratio of the image WIDTH (e.g. 0.07). */
  maxFontSize: number;
}

export interface TemplateDef {
  id: string;
  name: string;
  person?: PersonId;
  width: number;
  height: number;
  fields: FieldDef[];
  /** Each entry holds one string per field, in field order. */
  suggestions: string[][];
}

export interface FieldState {
  id: string;
  text: string;
  box: Box;
  style: TextStyle;
  align: Align;
  maxFontSize: number;
  color: string;
}

export interface LayoutResult {
  fontSize: number;
  lines: string[];
  lineHeight: number;
}
