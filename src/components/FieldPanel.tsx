"use client";

import { Dices, RotateCcw } from "lucide-react";
import { applySuggestion, PALETTE, randomSuggestion, resetField } from "@/lib/fields";
import type { FieldState, TemplateDef } from "@/lib/types";

type Props = {
  tpl: TemplateDef;
  fields: FieldState[];
  selectedId: string;
  onChange: (fields: FieldState[]) => void;
  onSelect: (id: string) => void;
  inputRef: (id: string, el: HTMLTextAreaElement | null) => void;
};

export const FONT_MIN = 0.03;
export const FONT_MAX = 0.12;
export const FONT_STEP = 0.005;

export function FieldPanel({ tpl, fields, selectedId, onChange, onSelect, inputRef }: Props) {
  const selected = fields.find((f) => f.id === selectedId) ?? fields[0];
  const selectedDef = tpl.fields.find((f) => f.id === selected.id)!;

  const update = (id: string, patch: Partial<FieldState>) =>
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  return (
    <div className="fields">
      {tpl.fields.map((def) => {
        const state = fields.find((f) => f.id === def.id)!;
        const inputId = `field-${def.id}`;
        return (
          <div key={def.id} className="field" data-selected={def.id === selected.id}>
            <label htmlFor={inputId}>{def.label}</label>
            <textarea
              id={inputId}
              ref={(el) => inputRef(def.id, el)}
              rows={2}
              value={state.text}
              placeholder={def.placeholder}
              onFocus={() => onSelect(def.id)}
              onChange={(e) => update(def.id, { text: e.target.value })}
            />
          </div>
        );
      })}

      <button
        type="button"
        className="btn suggest"
        onClick={() => onChange(applySuggestion(fields, randomSuggestion(tpl)))}
      >
        <Dices size={18} aria-hidden="true" />
        Gợi ý vui
      </button>

      <fieldset className="style-box">
        <legend>Kiểu chữ cho “{selectedDef.label}”</legend>

        <label className="size-row">
          <span>Cỡ chữ</span>
          <input
            type="range"
            min={FONT_MIN}
            max={FONT_MAX}
            step={FONT_STEP}
            value={selected.maxFontSize}
            onChange={(e) => update(selected.id, { maxFontSize: Number(e.target.value) })}
          />
        </label>

        <div className="colors" role="radiogroup" aria-label="Màu chữ">
          {PALETTE.map((c) => (
            <label key={c.value} className="swatch" style={{ "--swatch": c.value } as React.CSSProperties}>
              <input
                type="radio"
                name="color"
                value={c.value}
                checked={selected.color === c.value}
                aria-label={c.name}
                onChange={() => update(selected.id, { color: c.value })}
              />
            </label>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-small"
          onClick={() => onChange(fields.map((f) => (f.id === selected.id ? resetField(tpl, f) : f)))}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Về chỗ cũ
        </button>
      </fieldset>
    </div>
  );
}
