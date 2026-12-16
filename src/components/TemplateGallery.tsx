"use client";

import { useEffect, useRef, useState } from "react";
import { PEOPLE, type PersonId } from "@/lib/people";
import { PUBLISHED_TEMPLATES } from "@/lib/templates";
import type { TemplateDef } from "@/lib/types";
import { Editor } from "./Editor";
import { TemplateCard } from "./TemplateCard";

const peopleWithTemplates = PEOPLE.filter(({ id }) => PUBLISHED_TEMPLATES.some((template) => template.person === id));

export function TemplateGallery() {
  const [person, setPerson] = useState<PersonId | null>(null);
  const [selected, setSelected] = useState<TemplateDef | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLAnchorElement>(null);
  const startedOnBackdrop = useRef(false);
  const visibleTemplates = person
    ? PUBLISHED_TEMPLATES.filter((template) => template.person === person)
    : PUBLISHED_TEMPLATES;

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
      <div className="template-filters" role="group" aria-label="Lọc theo người">
        <button type="button" aria-pressed={person === null} onClick={() => setPerson(null)}>
          Tất cả
        </button>
        {peopleWithTemplates.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={person === id} onClick={() => setPerson(id)}>
            {name}
          </button>
        ))}
      </div>
      <ul className="grid" aria-label="Ảnh meme">
        {visibleTemplates.map((tpl, i) => (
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
