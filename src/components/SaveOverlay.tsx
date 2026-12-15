"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function SaveOverlay({ url, onClose }: { url: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="overlay" aria-labelledby="overlay-title" onClose={onClose}>
      <div className="overlay-head">
        <p id="overlay-title">Nhấn giữ ảnh để lưu</p>
        <button type="button" className="btn btn-small" onClick={() => dialogRef.current?.close()}>
          <X size={16} aria-hidden="true" />
          Đóng
        </button>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- object URL of the composed meme */}
      <img src={url} alt="Ảnh meme đã ghép" className="overlay-img" />
      <p className="overlay-note">Ứng dụng này không cho tải ảnh trực tiếp. Nhấn giữ ảnh rồi chọn Lưu ảnh.</p>
    </dialog>
  );
}
