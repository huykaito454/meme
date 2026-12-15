import { TemplateCard } from "@/components/TemplateCard";
import { TEMPLATES } from "@/lib/templates";

export default function Home() {
  return (
    <main className="home">
      <header className="home-hero">
        <h1 className="logo">meme.</h1>
        <p>Chọn một ảnh, gõ chữ vào, rồi gửi cho cả nhóm. Chưa tới một phút.</p>
      </header>
      <ul className="grid" aria-label="Ảnh meme">
        {TEMPLATES.map((tpl, i) => (
          <li key={tpl.id}>
            <TemplateCard tpl={tpl} priority={i === 0} />
          </li>
        ))}
      </ul>
    </main>
  );
}
