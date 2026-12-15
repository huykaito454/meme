import Image from "next/image";
import Link from "next/link";
import { thumbSrc } from "@/lib/templates";
import type { TemplateDef } from "@/lib/types";

type Props = {
  tpl: TemplateDef;
  priority?: boolean;
  onOpen: (opener: HTMLAnchorElement) => void;
};

export function TemplateCard({ tpl, priority = false, onOpen }: Props) {
  const height = Math.round((400 * tpl.height) / tpl.width);
  return (
    <Link
      href={`/edit/${tpl.id}/`}
      className="card"
      prefetch={false}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpen(event.currentTarget);
      }}
    >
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
