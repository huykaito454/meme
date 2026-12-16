import { describe, expect, it } from "vitest";
import { staticParams, templateMetadata } from "@/lib/meta";
import personVisibility from "@/lib/person-visibility.json";
import { TEMPLATES } from "@/lib/templates";

describe("page metadata", () => {
  it("lists static pages only for published people", () => {
    const published = TEMPLATES.filter(({ person }) => !person || personVisibility[person]);
    expect(staticParams().map(({ id }) => id)).toEqual(published.map(({ id }) => id));
    for (const { id, person } of TEMPLATES) {
      if (person && !personVisibility[person]) expect(templateMetadata(id)).toBeNull();
    }
  });

  it("gives each template page a Vietnamese title and a link preview image", () => {
    const meta = templateMetadata("duy-two-buttons");
    expect(meta?.title).toBe("Hai nút khó chọn — meme.");
    expect(JSON.stringify(meta?.openGraph)).toContain("/templates/duy-two-buttons-og.jpg");
  });

  it("returns null for an unknown template", () => {
    expect(templateMetadata("khong-co")).toBeNull();
  });
});
