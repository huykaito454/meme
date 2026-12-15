import { toPixels } from "./geometry";
import {
  blockHeight,
  FONT_ASCENT,
  innerBox,
  layoutText,
  STROKE_RATIO,
} from "./layout";
import type { FieldState, TemplateDef } from "./types";

const MEME_FONT = '"Anton"';

const fontAt = (size: number) => `${size}px ${MEME_FONT}`;

export function loadMemeFont() {
  // Anton is split into Latin and Vietnamese subsets.
  return document.fonts.load(fontAt(40), "AỔ").catch(() => undefined);
}

/**
 * Draws the template image and every field's text onto a canvas sized
 * `tpl.width * scale` × `tpl.height * scale`. Preview and export both call
 * this, only with a different scale, so the exported image matches the preview.
 */
export function drawMeme(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  tpl: TemplateDef,
  fields: FieldState[],
  scale: number,
): void {
  ctx.drawImage(img, 0, 0, tpl.width * scale, tpl.height * scale);

  for (const field of fields) {
    const text = field.text.toLocaleUpperCase("vi");
    if (!text.trim()) continue;

    const box = toPixels(field.box, tpl.width, tpl.height);
    const measure = (s: string, size: number) => {
      ctx.font = fontAt(size);
      return ctx.measureText(s).width;
    };
    const layout = layoutText(text, box.w, box.h, {
      maxFontSize: field.maxFontSize * tpl.width,
      measure,
    });
    if (!layout.lines.length) continue;

    const inner = innerBox(box.w, box.h);
    const x =
      field.align === "left"
        ? box.x + inner.pad
        : field.align === "right"
          ? box.x + box.w - inner.pad
          : box.x + box.w / 2;
    const blockTop = box.y + (box.h - blockHeight(layout.lines.length, layout.fontSize)) / 2;
    const firstBaseline = blockTop + FONT_ASCENT * layout.fontSize;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.font = fontAt(layout.fontSize);
    ctx.textAlign = field.align;
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineWidth = layout.fontSize * STROKE_RATIO;
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = field.color;
    layout.lines.forEach((line, i) => {
      const y = firstBaseline + i * layout.lineHeight;
      if (field.style === "outline") ctx.strokeText(line, x, y);
      ctx.fillText(line, x, y);
    });
    ctx.restore();
  }
}
