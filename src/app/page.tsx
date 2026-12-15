import { TemplateGallery } from "@/components/TemplateGallery";

export default function Home() {
  return (
    <main className="home">
      <header className="home-hero">
        <h1 className="logo">meme.</h1>
        <p>Chọn một ảnh, gõ chữ vào, rồi gửi cho cả nhóm.</p>
      </header>
      <TemplateGallery />
    </main>
  );
}
