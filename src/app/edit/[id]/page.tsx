import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Editor } from "@/components/Editor";
import { staticParams, templateMetadata } from "@/lib/meta";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return templateMetadata(id) ?? {};
}

export default async function EditPage({ params }: Props) {
  const { id } = await params;
  if (!templateMetadata(id)) notFound();
  return <Editor id={id} />;
}
