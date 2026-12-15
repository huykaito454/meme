import type { LayoutResult } from "./types";

/** Baseline-to-baseline distance as a multiple of the font size. */
export const LINE_HEIGHT = 1.3;
/**
 * Anton's extent above and below the baseline, as a multiple of the font size,
 * measured on the tallest Vietnamese capitals: stacked marks (Ổ) reach 1.17,
 * marks below (Ỵ) reach 0.24. Caps alone are 0.86 tall.
 */
export const FONT_ASCENT = 1.17;
export const FONT_DESCENT = 0.24;
/** Inner padding of a box, as a ratio of the box height. */
export const PADDING_RATIO = 0.06;
/** Outline thickness as a ratio of the font size. */
export const STROKE_RATIO = 0.08;

export type Measure = (text: string, fontSize: number) => number;

export interface LayoutOptions {
  maxFontSize: number;
  measure: Measure;
}

const segmenter = new Intl.Segmenter("vi", { granularity: "grapheme" });

/** Height of an n-line block, from the top of the first line's marks to the bottom of the last's. */
export function blockHeight(lines: number, fontSize: number): number {
  if (lines <= 0) return 0;
  return ((lines - 1) * LINE_HEIGHT + FONT_ASCENT + FONT_DESCENT) * fontSize;
}

export function innerBox(boxW: number, boxH: number) {
  const pad = PADDING_RATIO * boxH;
  return { w: Math.max(boxW - 2 * pad, 0), h: Math.max(boxH - 2 * pad, 0), pad };
}

/** Splits a word that is wider than the line into chunks, never inside a grapheme. */
function breakWord(word: string, fontSize: number, maxW: number, measure: Measure): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const { segment } of segmenter.segment(word)) {
    const next = current + segment;
    if (current && measure(next, fontSize) > maxW) {
      chunks.push(current);
      current = segment;
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function wrap(text: string, fontSize: number, maxW: number, measure: Measure): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate, fontSize) <= maxW) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      if (measure(word, fontSize) <= maxW) {
        line = word;
      } else {
        const chunks = breakWord(word, fontSize, maxW, measure);
        line = chunks.pop() ?? "";
        for (const chunk of chunks) lines.push(chunk);
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/**
 * The one layout rule shared by preview and export: wrap the text and pick
 * the largest font size (≤ maxFontSize) at which every line fits the box.
 * All values are pixels. The text is drawn as given (upper-casing happens before).
 */
export function layoutText(
  text: string,
  boxW: number,
  boxH: number,
  { maxFontSize, measure }: LayoutOptions,
): LayoutResult {
  const result = (fontSize: number, lines: string[]): LayoutResult => ({
    fontSize,
    lines,
    lineHeight: fontSize * LINE_HEIGHT,
  });
  if (!text.trim()) return result(maxFontSize, []);

  const inner = innerBox(boxW, boxH);
  if (inner.w <= 0 || inner.h <= 0 || maxFontSize <= 0) return result(0, []);

  function fit(size: number): LayoutResult | undefined {
    const lines = wrap(text, size, inner.w, measure);
    const fitsWidth = lines.every((l) => measure(l, size) <= inner.w);
    if (fitsWidth && blockHeight(lines.length, size) <= inner.h) return result(size, lines);
  }

  const atMax = fit(maxFontSize);
  if (atMax) return atMax;

  let best = result(0, []);
  let upper = maxFontSize;
  // Keep a layout that fits at every step, including sizes below one pixel.
  while (upper - best.fontSize > best.fontSize * 0.005) {
    const size = (best.fontSize + upper) / 2;
    if (size === best.fontSize || size === upper) break;
    const candidate = fit(size);
    if (candidate) best = candidate;
    else upper = size;
  }
  return best;
}
