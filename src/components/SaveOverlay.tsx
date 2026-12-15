"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function SaveOverlay({ url, onClose }: { url: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="overlay-title">
      <div className="overlay-head">
        <p id="overlay-title">Nhấn giữ ảnh để lưu</p>
        <button ref={closeRef} type="button" className="btn btn-small" onClick={onClose}>
          <X size={16} aria-hidden="true" />
          Đóng
        </button>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- object URL of the composed meme */}
      <img src={url} alt="Ảnh meme đã ghép" className="overlay-img" />
      <p className="overlay-note">Ứng dụng này không cho tải ảnh trực tiếp. Nhấn giữ ảnh rồi chọn Lưu ảnh.</p>
    </div>
  );
}
