# meme.

Web tạo meme tiếng Việt: chọn ảnh, gõ chữ vào khung có sẵn, rồi Copy, Tải về hoặc Chia sẻ ảnh PNG ở độ phân giải gốc. Mọi thứ chạy trên trình duyệt, không có backend.

Next.js (App Router) xuất ra web tĩnh (`output: "export"`). Thiết kế: `docs/superpowers/specs/2026-12-15-meme-creator-design.md`.

## Chạy trên máy

```bash
npm install
npm run dev        # http://localhost:3000 (tự tạo ảnh WebP trước)
npm test           # Vitest: bố cục chữ, vẽ canvas, cấu hình template, xuất ảnh
npm run typecheck
npm run lint
npm run build      # xuất web tĩnh vào out/
```

`npm run dev` và `npm run build` tự chạy `npm run images`. Lệnh này chuyển `templates/*.png` thành `public/templates/<id>.webp` (bản gốc), `<id>-thumb.webp` (rộng 400px) và `<id>-og.jpg` (ảnh xem trước khi gửi link). PNG gốc không bao giờ được gửi tới trình duyệt.

Ghi chú: với `next dev`, đường dẫn template không tồn tại (`/edit/abc/`) báo lỗi 500. Bản build qua nginx sẽ trả trang 404 đúng.

## Thêm template mới

1. Bỏ file `templates/<id>.png` vào repo.
2. Thêm một mục vào `TEMPLATES` trong `src/lib/templates.ts`, gồm: `id` (trùng tên file), `name`, `width` và `height` (đúng kích thước PNG), các khung chữ và ít nhất 6 câu gợi ý.
   - Tọa độ khung chữ (`x`, `y`, `w`, `h`) tính theo tỷ lệ 0–1 của ảnh.
   - `style`: `plain` (chữ đen, dùng trong ô sáng màu) hoặc `outline` (chữ trắng viền đen, dùng trên nền ảnh).
   - `maxFontSize`: tỷ lệ so với chiều rộng ảnh.
3. Chạy `npm test`. Test sẽ kiểm tra kích thước khớp PNG, khung nằm trong ảnh, số câu gợi ý, và không có emoji.

Không cần sửa code nào khác.

## Docker (VPS)

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://ten-mien-cua-ban -t meme-creator .
docker run -d --name meme -p 8080:80 --restart unless-stopped meme-creator
```

- `NEXT_PUBLIC_SITE_URL` là địa chỉ thật của site. Thẻ `og:image` dùng địa chỉ này để Zalo và Messenger hiện ảnh xem trước khi gửi link.
- Image cuối chỉ có nginx và thư mục `out/` (khoảng 105 MB).
- `nginx.conf` cache lâu cho `/_next/static/`, cache 7 ngày cho `/templates/`, không cache HTML, và trả `404.html` cho đường dẫn lạ.

## Kiểm thử thủ công trên thiết bị thật

Môi trường phát triển không giả lập được hết những trường hợp dưới đây. Cần thử trên máy thật trước khi công bố:

| Trình duyệt | Copy | Tải về | Chia sẻ | Lớp phủ "Nhấn giữ ảnh để lưu" | Ảnh xem trước khi gửi link |
|---|---|---|---|---|---|
| Chrome Android | | | | — | |
| Safari iOS | | | | — | |
| Trình duyệt trong Zalo | | | | | |
| Trình duyệt trong Messenger | | | | | |

Mỗi ô cần đạt:
- **Copy:** dán được vào khung chat.
- **Tải về:** file `meme-<id>.png` có trong thư viện ảnh hoặc thư mục Tải về.
- **Chia sẻ:** mở bảng chia sẻ của hệ điều hành.
- **Lớp phủ:** trong Zalo và Messenger, bấm Copy hoặc Tải về thì hiện ảnh toàn màn hình, nhấn giữ là lưu được.
- **Ảnh xem trước:** gửi link `/edit/<id>/` vào chat thì hiện ảnh template.
