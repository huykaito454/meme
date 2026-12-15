"use client";

import { useEffect, useRef, useState } from "react";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateDef } from "@/lib/types";
import { Editor } from "./Editor";
import { TemplateCard } from "./TemplateCard";

export function TemplateGallery() {
  const [selected, setSelected] = useState<TemplateDef | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLAnchorElement>(null);
  const startedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selected || !dialog || dialog.open) return;
    dialog.showModal();
    dialog.scrollTop = 0;
  }, [selected]);

  function onClose() {
    setSelected(null);
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
    startedOnBackdrop.current = false;
  }

  return (
    <>
      <ul className="grid" aria-label="Ảnh meme">
        {TEMPLATES.map((tpl, i) => (
          <li key={tpl.id}>
            <TemplateCard
              tpl={tpl}
              priority={i === 0}
              onOpen={(opener) => {
                openerRef.current = opener;
                setSelected(tpl);
              }}
            />
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        className="editor-dialog"
        aria-labelledby={selected ? "editor-dialog-title" : undefined}
        onClose={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        onPointerDown={(event) => {
          startedOnBackdrop.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (startedOnBackdrop.current && event.target === event.currentTarget) {
            event.currentTarget.close();
          }
          startedOnBackdrop.current = false;
        }}
      >
        {selected && (
          <Editor
            key={selected.id}
            id={selected.id}
            onClose={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </>
  );
}
