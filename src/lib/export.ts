import { drawMeme, MEME_FONT } from "./render";
import type { FieldState, TemplateDef } from "./types";

type ClipboardLike = Pick<Clipboard, "write">;

export const fileName = (id: string) => `meme-${id}.png`;

/** Zalo, Facebook, Messenger, Instagram and Line webviews usually block both copy and download. */
export function isInAppBrowser(ua: string): boolean {
  return /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\//i.test(ua);
}

export function canShareFiles(nav: Partial<Pick<Navigator, "canShare">>, file: File): boolean {
  try {
    return !!nav.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

/** Renders the meme at the template's original size, after the font and image are ready. */
export async function renderFull(
  tpl: TemplateDef,
  img: HTMLImageElement,
  fields: FieldState[],
): Promise<Blob> {
  await document.fonts.load(`40px ${MEME_FONT}`);
  await document.fonts.ready;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = tpl.width;
  canvas.height = tpl.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  drawMeme(ctx, img, tpl, fields, 1);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"),
  );
}

/**
 * Copies the PNG. The blob is passed as a promise so Safari keeps the click's
 * user gesture while the image is still being drawn.
 */
export async function copyImage(
  blob: Promise<Blob>,
  clipboard: ClipboardLike | undefined = globalThis.navigator?.clipboard,
): Promise<boolean> {
  if (!clipboard?.write || typeof ClipboardItem === "undefined") return false;
  try {
    await clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return true;
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareImage(blob: Blob, name: string): Promise<"shared" | "cancelled" | "failed"> {
  const file = new File([blob], name, { type: "image/png" });
  try {
    await navigator.share({ files: [file] });
    return "shared";
  } catch (err) {
    return err instanceof DOMException && err.name === "AbortError" ? "cancelled" : "failed";
  }
}
