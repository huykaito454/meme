import { House } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <Link href="/" className="logo" aria-label="Về trang chủ">
        meme.
      </Link>
      <h1>Không tìm thấy meme này</h1>
      <p>Đường dẫn có thể đã gõ sai. Chọn một ảnh khác ở trang chủ nhé.</p>
      <Link href="/" className="btn btn-primary">
        <House size={18} aria-hidden="true" />
        Về trang chủ
      </Link>
    </main>
  );
}
