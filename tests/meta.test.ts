import { describe, expect, it } from "vitest";
import { staticParams, templateMetadata } from "@/lib/meta";
import { TEMPLATES } from "@/lib/templates";

describe("page metadata", () => {
  it("lists one static page per template", () => {
    expect(staticParams().map(({ id }) => id)).toEqual(TEMPLATES.map(({ id }) => id));
  });

  it("gives each template page a Vietnamese title and a link preview image", () => {
    const meta = templateMetadata("two-buttons");
    expect(meta?.title).toBe("Hai nút khó chọn — meme.");
    expect(JSON.stringify(meta?.openGraph)).toContain("/templates/two-buttons-og.jpg");
  });

  it("returns null for an unknown template", () => {
    expect(templateMetadata("khong-co")).toBeNull();
  });
});
