import type { Metadata } from "next";
import { getPublishedTemplate, ogSrc, PUBLISHED_TEMPLATES } from "./templates";

export function staticParams(): { id: string }[] {
  return PUBLISHED_TEMPLATES.map((t) => ({ id: t.id }));
}

export function templateMetadata(id: string): Metadata | null {
  const tpl = getPublishedTemplate(id);
  if (!tpl) return null;
  const title = `${tpl.name} — meme.`;
  const description = `Ghi chữ lên ảnh "${tpl.name}" rồi copy hoặc tải về. Miễn phí, không cần đăng nhập.`;
  const image = { url: ogSrc(id), width: 1200, alt: tpl.name };
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
