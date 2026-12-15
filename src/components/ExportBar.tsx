"use client";

import { Copy, Download, Share2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { confetti } from "@/lib/confetti";
import {
  canShareFiles,
  copyImage,
  downloadBlob,
  fileName,
  isInAppBrowser,
  renderFull,
  shareImage,
} from "@/lib/export";
import type { FieldState, TemplateDef } from "@/lib/types";
import { SaveOverlay } from "./SaveOverlay";
import { Toast, type ToastMessage } from "./Toast";

type Props = { tpl: TemplateDef; img: HTMLImageElement | null; fields: FieldState[] };

const COPIED = ["Đã copy ảnh. Dán vào nhóm chat thôi!", "Copy xong. Cả nhóm sắp cười rồi.", "Ảnh đã nằm trong clipboard."];
const SAVED = ["Đã tải ảnh về máy.", "Tải xong. Gửi cho cả nhóm nhé!", "Ảnh đã về máy, chờ gì nữa."];
const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

function burstFrom(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top, container: e.currentTarget.closest("dialog") };
}

export function ExportBar({ tpl, img, fields }: Props) {
  const [busy, setBusy] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [overlayUrl, setOverlayUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    // Browser-only checks, run after hydration so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInApp(isInAppBrowser(navigator.userAgent));
    setCanShare(canShareFiles(navigator, new File([""], "meme.png", { type: "image/png" })));
  }, []);

  const say = useCallback((text: string) => setToast({ id: Date.now(), text }), []);
  const clearToast = useCallback(() => setToast(null), []);
  const closeOverlay = useCallback(() => {
    setOverlayUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  }, []);

  async function run(action: (blob: Promise<Blob>) => Promise<void>) {
    if (!img || busy) return;
    setBusy(true);
    const blob = renderFull(tpl, img, fields);
    try {
      await action(blob);
    } catch {
      say("Chưa ghép được ảnh. Thử lại một lần nữa nhé.");
    } finally {
      setBusy(false);
    }
  }

  const showOverlay = async (blob: Promise<Blob>) => setOverlayUrl(URL.createObjectURL(await blob));

  const onCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    const origin = burstFrom(e);
    return run(async (blob) => {
      if (inApp) return showOverlay(blob);
      if (await copyImage(blob)) {
        say(pick(COPIED));
        confetti(origin);
        return;
      }
      downloadBlob(await blob, fileName(tpl.id));
      say("Trình duyệt không cho copy, mình tải về giúp nhé.");
    });
  };

  const onDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
    const origin = burstFrom(e);
    return run(async (blob) => {
      if (inApp) return showOverlay(blob);
      downloadBlob(await blob, fileName(tpl.id));
      say(pick(SAVED));
      confetti(origin);
    });
  };

  const onShare = (e: React.MouseEvent<HTMLButtonElement>) => {
    const origin = burstFrom(e);
    return run(async (blob) => {
      const result = await shareImage(await blob, fileName(tpl.id));
      if (result === "shared") confetti(origin);
      if (result === "failed") await showOverlay(blob);
    });
  };

  const disabled = !img || busy;

  return (
    <>
      <div className="export-bar">
        {busy && <span className="export-busy">Đang ghép ảnh…</span>}
        <div className="export-buttons">
          <button type="button" className="btn" onClick={onCopy} disabled={disabled}>
            <Copy size={18} aria-hidden="true" />
            Copy
          </button>
          <button type="button" className="btn btn-primary" onClick={onDownload} disabled={disabled}>
            <Download size={18} aria-hidden="true" />
            Tải về
          </button>
          {canShare && (
            <button type="button" className="btn" onClick={onShare} disabled={disabled}>
              <Share2 size={18} aria-hidden="true" />
              Chia sẻ
            </button>
          )}
        </div>
      </div>
      <Toast message={toast} onDone={clearToast} />
      {overlayUrl && <SaveOverlay url={overlayUrl} onClose={closeOverlay} />}
    </>
  );
}
