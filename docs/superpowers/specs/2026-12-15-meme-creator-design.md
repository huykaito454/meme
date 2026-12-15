# Meme Creator — Thiết kế

Ngày: 2026-12-15

## Mục đích và lý do

Một website tạo meme **miễn phí, chạy hoàn toàn trên trình duyệt**, dùng bộ ảnh meme do chủ dự án tự tạo bằng Codex (thư mục `templates/`). Người dùng vào trang, chọn một ảnh, ghi chữ lên ảnh, rồi **copy** hoặc **tải ảnh về**. Không cần đăng nhập, không cần tài khoản.

Ý tưởng tham khảo là trình tạo meme của imgflip (https://imgflip.com/memegenerator), nhưng giao diện phải **hiện đại, tối giản, đẹp hơn** và vẫn **vui** đúng chất meme. Mục tiêu là làm xong một meme trong chưa tới một phút để mang đi chia sẻ.

## Mục tiêu

- Trang chủ là lưới các ảnh meme có sẵn. Bấm vào một ảnh là sang màn hình chỉnh sửa.
- Mỗi ảnh có **khung chữ đặt sẵn** đúng các chỗ trống trong ảnh (bong bóng thoại, ô nhãn, nhãn nhân vật), nên người dùng vào là gõ được ngay.
- Chữ tự co nhỏ cho vừa khung. Người dùng có thể kéo chữ sang chỗ khác, đổi cỡ chữ và màu chữ.
- Nút **Copy** (chép ảnh vào clipboard) và **Tải về** (PNG). Ảnh xuất ra ở độ phân giải gốc của template.
- Chạy tốt trên điện thoại lẫn máy tính.
- Thêm ảnh mới dễ dàng: bỏ file vào `templates/` và khai báo khung chữ trong một file cấu hình.

## Ngoài phạm vi (không làm ở bản này)

- Người dùng tải ảnh của họ lên (có thể làm sau).
- Tài khoản, lưu meme lên server, thư viện meme cộng đồng, bình luận, bình chọn.
- Backend hay cơ sở dữ liệu nào.
- Chèn sticker hoặc vẽ tay lên ảnh, ảnh GIF động.

## Những điều không được xảy ra (dù về kỹ thuật vẫn "chạy được")

- Trang tải chậm trên điện thoại vì ảnh PNG 2MB.
- Chữ tiếng Việt có dấu bị lỗi phông, mất dấu hoặc dấu đè lên nhau.
- Ảnh tải về bị mờ, sai vị trí chữ so với lúc xem trước, hoặc bị dính watermark.
- Giao diện rối, nhiều nút, nhìn giống công cụ chỉnh ảnh nặng nề thay vì một trò vui.
- Hiệu ứng vui che mất ảnh hoặc làm chậm thao tác chính.

## Ràng buộc

- Web tĩnh, miễn phí hoàn toàn, không có máy chủ: mọi xử lý ảnh làm trên trình duyệt.
- Hiện có 3 template:

| File | Kích thước | Chỗ trống để ghi chữ |
|---|---|---|
| `distracted-boyfriend.png` | 1536×1024 | 3 nhân vật: cô gái áo đỏ (trái), chàng trai (giữa), bạn gái (phải) |
| `this-is-fine.png` | 1254×1254 | 1 bong bóng thoại trắng (góc trên bên phải) |
| `two-buttons.png` | 1122×1402 | 2 ô nhãn trống dưới 2 nút đỏ (nửa trên); nửa dưới là người lau mồ hôi |

- Mỗi file PNG khoảng 2MB.

## Các hướng đã cân nhắc

1. **HTML/CSS/JS thuần, không cần công cụ build.** Đơn giản nhất, nhưng phải tự cập nhật giao diện mỗi khi dữ liệu đổi, và tự nén ảnh bằng tay. Thêm template về sau dễ bị rối.
2. **Vite + Svelte, xuất ra web tĩnh (đã chọn).** Code gọn, bundle nhẹ. Bước build tự nén PNG sang WebP. Đăng miễn phí trên Cloudflare Pages.
3. **Next.js/React.** Nặng hơn mức cần thiết cho một trang không có backend, nên loại.

Chủ dự án giao lại quyết định kỹ thuật và giao diện, nên chọn hướng 2.

## Thiết kế

### Công nghệ (quyết định của người thiết kế)

- Vite + Svelte 5 + TypeScript, xuất ra web tĩnh (`dist/`).
- Ảnh ghép và xuất bằng HTML Canvas 2D.
- Hosting: Cloudflare Pages, gói miễn phí.

### Dữ liệu template

Một file cấu hình, ví dụ `src/templates.ts`, mỗi template khai báo:

- `id`, `name` (tên tiếng Việt hiển thị), đường dẫn ảnh gốc, kích thước gốc.
- Danh sách khung chữ. Mỗi khung có:
  - Vị trí và kích thước tính theo **tỷ lệ so với ảnh** (0–1), để đúng ở mọi kích thước hiển thị.
  - Kiểu chữ mặc định: `outline` (chữ trắng viền đen, dùng khi chữ nằm trên nền ảnh) hoặc `plain` (chữ đen không viền, dùng trong bong bóng thoại hoặc ô nhãn sáng màu).
  - Căn lề, câu chữ gợi ý (placeholder) và cỡ chữ tối đa.
- Danh sách câu gợi ý vui cho nút 🎲.

Vị trí khung ban đầu (ước lượng, cần căn chỉnh lại bằng mắt khi làm):

| Template | Khung | x | y | w | h | Kiểu |
|---|---|---|---|---|---|---|
| this-is-fine | Bong bóng thoại | 0.47 | 0.08 | 0.48 | 0.29 | plain |
| two-buttons | Nút trái | 0.05 | 0.235 | 0.38 | 0.12 | plain |
| two-buttons | Nút phải | 0.56 | 0.235 | 0.40 | 0.12 | plain |
| two-buttons | Người (tùy chọn, để trống mặc định) | 0.05 | 0.86 | 0.90 | 0.10 | outline |
| distracted-boyfriend | Cô gái áo đỏ | 0.03 | 0.55 | 0.30 | 0.15 | outline |
| distracted-boyfriend | Chàng trai | 0.46 | 0.48 | 0.28 | 0.15 | outline |
| distracted-boyfriend | Bạn gái | 0.73 | 0.55 | 0.25 | 0.15 | outline |

Thêm template mới = thêm file ảnh vào `templates/` + thêm một mục vào file cấu hình. Không cần sửa code khác.

### Ảnh

- Build tự tạo từ mỗi PNG gốc:
  - Một ảnh thumbnail WebP nhỏ (khoảng 400px) cho lưới trang chủ.
  - Một ảnh WebP chất lượng cao ở kích thước gốc, dùng cho màn hình chỉnh sửa và khi xuất ảnh.
- File PNG gốc không phải tải về trình duyệt.

### Màn hình

**Trang chủ**
- Tiêu đề lớn, một dòng giới thiệu ngắn, vui.
- Lưới thẻ ảnh. Khi rê chuột qua (hoặc chạm trên điện thoại), thẻ lắc nhẹ.
- Bấm vào thẻ thì sang màn hình chỉnh sửa, URL dạng `#/edit/<id>` để chia sẻ link thẳng tới một template.

**Màn hình chỉnh sửa**

```
┌──────────────────────────────────────────────┐
│ meme.                          ← Chọn ảnh khác │
├────────────────────────────┬─────────────────┤
│                            │ Chữ 1 [_______] │
│      [ ẢNH + CHỮ TRÊN ẢNH ]│ Chữ 2 [_______] │
│                            │ 🎲 Gợi ý vui     │
│                            │ Cỡ chữ ─●─  Màu ●│
│                            │ [ Copy ][Tải về]│
└────────────────────────────┴─────────────────┘
Điện thoại: ảnh ở trên, các ô chữ ở dưới, nút Copy/Tải về cố định ở đáy màn hình.
```

- Xem trước: ảnh hiển thị kèm các khung chữ phủ lên đúng vị trí, cập nhật ngay khi gõ.
- Mỗi khung chữ có một ô nhập ở bảng bên cạnh. Bấm vào chữ trên ảnh thì focus đúng ô nhập tương ứng.
- Kéo chữ trên ảnh để đổi vị trí (chuột và cảm ứng). Có nút đưa chữ về vị trí ban đầu.
- Chỉnh cỡ chữ và màu chữ cho khung đang chọn. Màu chỉ cần một bảng vài màu chọn sẵn.
- Xuống dòng được (Enter trong ô nhập).
- Chữ tự co nhỏ để vừa khung, không nhỏ hơn một mức tối thiểu. Chữ dài quá thì tự xuống dòng trong khung.
- Quy tắc cỡ chữ và kéo thả (quyết định của người thiết kế):
  - Thanh cỡ chữ đặt **cỡ tối đa**. Tính năng tự co vẫn được thu nhỏ chữ dưới mức đó để vừa khung, nên chữ không bao giờ tràn khung.
  - Kéo chữ là kéo **cả khung** (giữ nguyên chiều rộng, chiều cao và cách ngắt dòng). Khung luôn nằm trong ảnh, không kéo ra ngoài được.
  - Một hàm bố cục duy nhất (ngắt dòng + co chữ) dùng chung cho cả xem trước lẫn xuất ảnh.
- Nút 🎲 điền câu gợi ý ngẫu nhiên cho template.

### Xuất ảnh

- Vẽ lại toàn bộ lên canvas ở kích thước gốc: ảnh, rồi từng khung chữ với cùng quy tắc ngắt dòng và co chữ như lúc xem trước. Ảnh xuất ra phải khớp với ảnh xem trước.
- Chờ phông chữ tải xong (`document.fonts`) rồi mới vẽ.
- **Tải về:** file PNG, tên dạng `meme-<id>.png`.
- **Copy:** dùng Clipboard API với ảnh PNG. Nếu trình duyệt không hỗ trợ hoặc bị từ chối thì báo nhẹ nhàng và tự chuyển sang tải về.
- **Trên điện thoại** (quyết định của người thiết kế): nếu trình duyệt có Web Share API hỗ trợ chia sẻ file thì có thêm nút **Chia sẻ** để gửi ảnh thẳng sang Zalo, Messenger, v.v. Trình duyệt nhúng trong app (Zalo, Messenger, Facebook) thường chặn cả copy lẫn tải về. Khi cả hai cách đều thất bại, hiện ảnh đã ghép trong một lớp phủ toàn màn hình kèm hướng dẫn "Nhấn giữ ảnh để lưu". Như vậy người dùng luôn lấy được ảnh. Kiểm thử thủ công trên Chrome Android, Safari iOS và trình duyệt trong Zalo, Messenger.
- Không có watermark.

### Phông chữ và giao diện

- Chữ trên meme: **Anton** (có hỗ trợ tiếng Việt, thay cho Impact vốn hiển thị dấu không tốt), viết hoa mặc định. Phông được đóng gói kèm web, không gọi Google Fonts lúc chạy.
- Chữ giao diện: một phông sans hiện đại có tiếng Việt (ví dụ Be Vietnam Pro).
- Màu: nền kem sáng, chữ gần đen, một màu nhấn nổi bật cho nút chính. Bo góc mềm, khoảng trắng rộng.
- Toàn bộ giao diện bằng tiếng Việt.

### Chất vui

- Thẻ template lắc nhẹ khi rê chuột qua.
- Nút 🎲 gợi ý câu chữ ngẫu nhiên.
- Bung pháo giấy nhỏ khi tải về hoặc copy thành công, kèm một câu thông báo hài hước ngắn.
- Tắt hết chuyển động khi hệ điều hành bật `prefers-reduced-motion`.

### Chất lượng

- Lighthouse trên điện thoại: hiệu năng tốt; trang chủ không tải ảnh lớn.
- Dùng được bằng bàn phím: các ô nhập và nút có nhãn rõ ràng.
- Kiểm thử tự động cho phần logic: ngắt dòng và co chữ vừa khung, đổi tọa độ tỷ lệ sang pixel, đọc cấu hình template.

## Để người làm tự quyết

- Cấu trúc thư mục và component Svelte.
- Công cụ nén ảnh lúc build (ví dụ sharp qua một script hoặc plugin Vite).
- Thư viện pháo giấy (hoặc tự viết), miễn là nhẹ.
- Màu nhấn cụ thể, logo chữ, câu chữ hài hước trong giao diện và câu gợi ý cho từng template.
- Căn chỉnh lại vị trí khung chữ cho khớp ảnh thật.
