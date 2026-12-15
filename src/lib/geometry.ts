import type { Box } from "./types";

export function toPixels(box: Box, width: number, height: number): Box {
  return { x: box.x * width, y: box.y * height, w: box.w * width, h: box.h * height };
}

/** Keeps the box's size and pushes it back inside the 0–1 image area. */
export function clampBox(box: Box): Box {
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), Math.max(max, 0));
  return { ...box, x: clamp(box.x, 1 - box.w), y: clamp(box.y, 1 - box.h) };
}

export function moveBox(box: Box, dxRatio: number, dyRatio: number): Box {
  return clampBox({ ...box, x: box.x + dxRatio, y: box.y + dyRatio });
}
