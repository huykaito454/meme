"use client";

import { useEffect, useRef, useState } from "react";
import { moveBox } from "@/lib/geometry";
import { drawMeme, MEME_FONT } from "@/lib/render";
import type { Box, FieldState, TemplateDef } from "@/lib/types";

type Props = {
  tpl: TemplateDef;
  img: HTMLImageElement | null;
  fields: FieldState[];
  labels: Record<string, string>;
  selectedId: string;
  onSelect: (id: string) => void;
  onMove: (id: string, box: Box) => void;
};

type Drag = {
  id: string;
  startX: number;
  startY: number;
  startBox: Box;
  width: number;
  height: number;
  moved: boolean;
};

const DRAG_THRESHOLD_PX = 4;
const KEY_STEP = 0.01;

export function MemePreview({ tpl, img, fields, labels, selectedId, onSelect, onMove }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);
  const [cssWidth, setCssWidth] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setCssWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    document.fonts
      .load(`40px ${MEME_FONT}`)
      .then(() => document.fonts.ready)
      .then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !img || !cssWidth) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round((cssWidth * dpr * tpl.height) / tpl.width);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMeme(ctx, img, tpl, fields, canvas.width / tpl.width);
  }, [img, cssWidth, fields, tpl, fontsReady]);

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>, field: FieldState) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: field.id,
      startX: e.clientX,
      startY: e.clientY,
      startBox: field.box,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    if (!d.moved) onSelect(d.id);
    d.moved = true;
    onMove(d.id, moveBox(d.startBox, dx / d.width, dy / d.height));
  }

  function handlePointerUp() {
    justDragged.current = drag.current?.moved ?? false;
    drag.current = null;
  }

  function handleClick(id: string) {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    onSelect(id);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, field: FieldState) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    };
    const step = moves[e.key];
    if (!step) return;
    e.preventDefault();
    onMove(field.id, moveBox(field.box, step[0], step[1]));
  }

  return (
    <div
      ref={wrapRef}
      className="preview"
      style={
        {
          aspectRatio: `${tpl.width} / ${tpl.height}`,
          "--ratio": tpl.width / tpl.height,
        } as React.CSSProperties
      }
      aria-busy={!img}
    >
      {!img && <div className="preview-loading">Đang tải ảnh…</div>}
      <canvas ref={canvasRef} className="preview-canvas" role="img" aria-label={`Ảnh xem trước: ${tpl.name}`} />
      {img &&
        fields.map((f) => (
          <button
            key={f.id}
            type="button"
            className="hitbox"
            data-selected={f.id === selectedId}
            style={{
              left: `${f.box.x * 100}%`,
              top: `${f.box.y * 100}%`,
              width: `${f.box.w * 100}%`,
              height: `${f.box.h * 100}%`,
            }}
            aria-label={`${labels[f.id]}: bấm để sửa chữ, kéo hoặc dùng phím mũi tên để di chuyển`}
            onPointerDown={(e) => handlePointerDown(e, f)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={() => handleClick(f.id)}
            onKeyDown={(e) => handleKeyDown(e, f)}
          />
        ))}
    </div>
  );
}
