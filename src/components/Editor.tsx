"use client";

import { ArrowLeft, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { initialFields } from "@/lib/fields";
import { getTemplate, imageSrc } from "@/lib/templates";
import type { Box, FieldState } from "@/lib/types";
import { ExportBar } from "./ExportBar";
import { FieldPanel } from "./FieldPanel";
import { MemePreview } from "./MemePreview";

export function Editor({ id, onClose }: { id: string; onClose?: () => void }) {
  const tpl = getTemplate(id)!;
  const Content = onClose ? "div" : "main";
  const [fields, setFields] = useState<FieldState[]>(() => initialFields(tpl));
  const [selectedId, setSelectedId] = useState(tpl.fields[0].id);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [imgError, setImgError] = useState(false);
  const inputs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const labels = useMemo(() => Object.fromEntries(tpl.fields.map((f) => [f.id, f.label])), [tpl]);

  useEffect(() => {
    let alive = true;
    const image = new Image();
    image.src = imageSrc(tpl.id);
    image
      .decode()
      .then(() => alive && setImg(image))
      .catch(() => alive && setImgError(true));
    return () => {
      alive = false;
    };
  }, [tpl.id]);

  const selectFromImage = useCallback((fieldId: string) => {
    setSelectedId(fieldId);
    inputs.current[fieldId]?.focus({ preventScroll: true });
  }, []);

  const move = useCallback((fieldId: string, box: Box) => {
    setFields((fs) => fs.map((f) => (f.id === fieldId ? { ...f, box } : f)));
  }, []);

  return (
    <div className="editor">
      <header className="editor-bar">
        {onClose ? (
          <>
            <h2 id="editor-dialog-title" className="panel-title">{tpl.name}</h2>
            <button type="button" className="btn editor-close" aria-label="Đóng trình chỉnh sửa" onClick={onClose}>
              <X size={22} aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <Link href="/" className="logo editor-logo" aria-label="meme. — trang chủ">
              meme.
            </Link>
            <Link href="/" className="btn btn-quiet">
              <ArrowLeft size={18} aria-hidden="true" />
              Chọn ảnh khác
            </Link>
          </>
        )}
      </header>

      <Content className="editor-main">
        <section className="stage" aria-label="Xem trước">
          {imgError ? (
            <p className="stage-error">Không tải được ảnh. Kiểm tra mạng rồi tải lại trang.</p>
          ) : (
            <MemePreview
              tpl={tpl}
              img={img}
              fields={fields}
              labels={labels}
              selectedId={selectedId}
              onSelect={selectFromImage}
              onMove={move}
            />
          )}
          <p className="stage-hint">Kéo chữ trên ảnh để đổi chỗ.</p>
        </section>

        <aside className="panel">
          {!onClose && <h1 className="panel-title">{tpl.name}</h1>}
          <FieldPanel
            tpl={tpl}
            fields={fields}
            selectedId={selectedId}
            onChange={setFields}
            onSelect={setSelectedId}
            inputRef={(fieldId, el) => {
              inputs.current[fieldId] = el;
            }}
          />
          <ExportBar tpl={tpl} img={img} fields={fields} />
        </aside>
      </Content>
    </div>
  );
}
