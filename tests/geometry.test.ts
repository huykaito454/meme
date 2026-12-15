import { describe, expect, it } from "vitest";
import { clampBox, moveBox, toPixels } from "@/lib/geometry";
import type { Box } from "@/lib/types";

function expectBox(actual: Box, expected: Box) {
  expect(actual.x).toBeCloseTo(expected.x);
  expect(actual.y).toBeCloseTo(expected.y);
  expect(actual.w).toBeCloseTo(expected.w);
  expect(actual.h).toBeCloseTo(expected.h);
}

describe("geometry", () => {
  it("converts ratios to pixels", () => {
    expect(toPixels({ x: 0.5, y: 0.25, w: 0.5, h: 0.5 }, 1000, 800)).toEqual({
      x: 500, y: 200, w: 500, h: 400,
    });
  });

  it("clamps a box back inside the image without resizing it", () => {
    expectBox(clampBox({ x: 0.9, y: -0.1, w: 0.3, h: 0.2 }), { x: 0.7, y: 0, w: 0.3, h: 0.2 });
  });

  it("moves a box and stops at the edges", () => {
    expectBox(moveBox({ x: 0.1, y: 0.1, w: 0.2, h: 0.2 }, -0.5, 0.05), {
      x: 0, y: 0.15, w: 0.2, h: 0.2,
    });
  });
});
