import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "meme.",
  description: "Tạo meme trong chưa tới một phút.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
