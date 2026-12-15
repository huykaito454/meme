import Image from "next/image";
import Link from "next/link";
import { thumbSrc } from "@/lib/templates";
import type { TemplateDef } from "@/lib/types";

export function TemplateCard({ tpl, priority = false }: { tpl: TemplateDef; priority?: boolean }) {
  const height = Math.round((400 * tpl.height) / tpl.width);
  return (
    <Link href={`/edit/${tpl.id}/`} className="card">
      <Image
        src={thumbSrc(tpl.id)}
        alt=""
        width={400}
        height={height}
        priority={priority}
        style={{ "--ratio": `${tpl.width} / ${tpl.height}` } as React.CSSProperties}
      />
      <span className="card-name">{tpl.name}</span>
    </Link>
  );
}
