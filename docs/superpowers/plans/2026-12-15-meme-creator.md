# Meme Creator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web tĩnh tạo meme tiếng Việt: chọn template → gõ chữ vào khung đặt sẵn → Copy / Tải về / Chia sẻ ảnh PNG ở độ phân giải gốc.

**Architecture:** Next.js App Router xuất ra web tĩnh (`output: 'export'`). Mỗi template có một trang `/edit/<id>/` tạo sẵn lúc build, kèm thẻ Open Graph để link gửi vào Zalo/Messenger có ảnh xem trước. Toàn bộ logic chữ nằm trong các hàm thuần TypeScript (`src/lib/`) có test bằng Vitest. Xem trước và xuất ảnh dùng **chung một hàm vẽ canvas** (`drawMeme`), chỉ khác hệ số `scale`, nên ảnh xuất luôn khớp ảnh xem trước. Một script Node (sharp) chuyển PNG trong `templates/` sang WebP/JPEG trước mỗi lần `dev`/`build`. Deploy: Docker (nginx phục vụ thư mục `out/`) trên VPS.

**Tech Stack:** Next.js (App Router, bản mới nhất), React, TypeScript, Vitest, sharp, `lucide-react`, `@fontsource/anton`, `@fontsource/be-vietnam-pro`, Docker + nginx.

**Spec:** `docs/superpowers/specs/2026-12-15-meme-creator-design.md`

**Thay đổi so với spec (chủ dự án quyết định ngày 2026-12-15):** dùng Next.js static export thay cho Vite + Svelte; deploy bằng Docker nginx trên VPS thay cho Cloudflare Pages; URL là `/edit/<id>/` thay cho `#/edit/<id>`; **không dùng emoji trong giao diện**, icon dùng Lucide (nút 🎲 trong spec thành icon `Dices`).

## Global Constraints

- Không chạy code phía server lúc runtime: `output: 'export'`, mọi xử lý ảnh làm trên trình duyệt. Không gọi mạng lúc chạy (không Google Fonts, không CDN). Phông đóng gói qua `@fontsource`, import subset `vietnamese` và `latin`.
- **Không emoji** ở bất kỳ đâu trong giao diện (nút, nhãn, toast, tiêu đề, câu gợi ý). Icon chỉ dùng `lucide-react`.
- Toàn bộ chữ giao diện bằng tiếng Việt.
- Chữ meme: phông **Anton**, viết hoa mặc định (`toLocaleUpperCase('vi')`). Chữ giao diện: **Be Vietnam Pro**.
- Ảnh xuất: PNG, kích thước gốc template, tên `meme-<id>.png`, **không watermark**.
- Trang chủ chỉ tải thumbnail WebP (rộng 400px); PNG gốc không bao giờ được trình duyệt tải.
- Mọi tọa độ khung chữ là tỷ lệ 0–1 so với ảnh.
- Thêm template = thêm PNG vào `templates/` + một mục trong `src/lib/templates.ts`. Không sửa code khác.
- Màu giao diện: nền kem `#FFF8EC`, chữ `#1A1A1A`, màu nhấn `#FF5A36`. Logo chữ `meme.`
- Mọi animation tắt khi `prefers-reduced-motion: reduce`.
- URL gốc của site lấy từ biến môi trường lúc build `NEXT_PUBLIC_SITE_URL` (dùng cho `metadataBase`); mặc định `http://localhost:3000`.

## Review Focus

1. **Một từ rất dài không có dấu cách** (ví dụ dán URL) → phải bẻ theo ký tự và co chữ, không tràn ra ngoài khung. (Test ở Task 3.)
2. **Chữ hoa tiếng Việt có dấu chồng ở dòng đầu** (`Ổ`, `Ữ`, `Ẫ`) → dấu không bị cắt ở mép trên khung và không đè lên dòng trên. (Test ở Task 3 + kiểm tra ở Task 6.)
3. **Xuất ảnh trước khi phông/ảnh tải xong** (bấm Tải về ngay khi vừa mở) → ảnh xuất vẫn dùng Anton và có ảnh nền. (Kiểm tra ở Task 7.)
4. **URL `/edit/<id>/` không tồn tại** → trang 404 tiếng Việt có nút về trang chủ, không màn hình trắng. (Test ở Task 5 + kiểm tra ở Task 8 qua nginx.)
5. **Clipboard bị từ chối / trình duyệt trong Zalo, Messenger** → người dùng vẫn lấy được ảnh (tải về hoặc lớp phủ "Nhấn giữ ảnh để lưu"). (Test ở Task 7.)

---

## Cấu trúc file

```
package.json, next.config.ts, tsconfig.json, vitest.config.ts, .gitignore
scripts/build-images.mjs          PNG → public/templates/<id>.webp, <id>-thumb.webp, <id>-og.jpg
src/app/layout.tsx                html lang="vi", phông, app.css, metadataBase
src/app/globals.css               biến màu, reset, reduced-motion
src/app/page.tsx                  trang chủ (server component, tĩnh)
src/app/edit/[id]/page.tsx        generateStaticParams, generateMetadata, render <Editor>
src/app/not-found.tsx             404 tiếng Việt
src/lib/types.ts                  kiểu dữ liệu dùng chung
src/lib/templates.ts              cấu hình template + getTemplate
src/lib/geometry.ts               tỷ lệ ↔ pixel, kẹp khung trong ảnh
src/lib/layout.ts                 ngắt dòng + co chữ (hàm duy nhất)
src/lib/render.ts                 drawMeme: vẽ ảnh + chữ lên canvas
src/lib/fields.ts                 FieldState, PALETTE, gợi ý ngẫu nhiên
src/lib/export.ts                 render ảnh gốc, tải về, copy, chia sẻ, phát hiện in-app
src/lib/confetti.ts               pháo giấy canvas tự viết
src/components/TemplateCard.tsx
src/components/Editor.tsx         'use client'
src/components/MemePreview.tsx    'use client' — canvas + khung trong suốt để kéo/bấm
src/components/FieldPanel.tsx     'use client' — ô nhập, gợi ý, cỡ chữ, màu, đặt lại
src/components/ExportBar.tsx      'use client' — Copy / Tải về / Chia sẻ
src/components/SaveOverlay.tsx    'use client'
src/components/Toast.tsx          'use client'
Dockerfile, nginx.conf, .dockerignore, README.md
tests/*.test.ts
```

## Kiểu dữ liệu dùng chung (`src/lib/types.ts`)

```ts
export type TextStyle = 'outline' | 'plain';
export type Align = 'left' | 'center' | 'right';
export interface Box { x: number; y: number; w: number; h: number } // tỷ lệ 0–1
export interface FieldDef {
  id: string; label: string; box: Box; style: TextStyle; align: Align;
  placeholder: string;
  maxFontSize: number;   // tỷ lệ so với CHIỀU RỘNG ảnh, ví dụ 0.07
}
export interface TemplateDef {
  id: string; name: string; width: number; height: number;
  fields: FieldDef[];
  suggestions: string[][]; // mỗi phần tử: một chuỗi cho mỗi field, theo thứ tự fields
}
export interface FieldState {
  id: string; text: string; box: Box; style: TextStyle; align: Align;
  maxFontSize: number; color: string;
}
export interface LayoutResult { fontSize: number; lines: string[]; lineHeight: number }
```

Đường dẫn ảnh suy ra từ id (trong `templates.ts`): `imageSrc(id) = /templates/<id>.webp`, `thumbSrc(id) = /templates/<id>-thumb.webp`, `ogSrc(id) = /templates/<id>-og.jpg`.

Hằng số (trong `src/lib/layout.ts`, export): `MIN_FONT_RATIO = 0.02` (tỷ lệ chiều rộng ảnh), `LINE_HEIGHT = 1.2`, `PADDING_RATIO = 0.06` (đệm trong khung, tỷ lệ chiều cao khung), `STROKE_RATIO = 0.08` (độ dày viền so với cỡ chữ).

Bảng màu (trong `src/lib/fields.ts`, export `PALETTE: {value:string; name:string}[]`): Trắng `#FFFFFF`, Đen `#111111`, Vàng `#FFE14D`, Đỏ `#FF3B30`, Xanh dương `#2F80ED`, Xanh lá `#27AE60`. Mặc định: `outline` → `#FFFFFF`; `plain` → `#111111`.

---

### Task 1: Dựng dự án Next.js + pipeline ảnh

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/app/layout.tsx`, `src/app/page.tsx` (tạm hiện `meme.`), `src/app/globals.css`, `scripts/build-images.mjs`
- Test: `tests/build-images.test.ts`

**Interfaces:**
- Produces: `npm run images` sinh cho mọi `templates/*.png` (`<id>` = tên file bỏ `.png`) vào `public/templates/`: `<id>.webp` (kích thước gốc, quality 90), `<id>-thumb.webp` (rộng 400px, quality 80), `<id>-og.jpg` (rộng 1200px, quality 82). Export `buildImages(srcDir: string, outDir: string): Promise<string[]>` (trả về danh sách id).
- Scripts: `"images": "node scripts/build-images.mjs"`, `"predev"` và `"prebuild"` = `npm run images`, `"dev": "next dev"`, `"build": "next build"`, `"test": "vitest run"`, `"typecheck": "tsc --noEmit"`, `"lint": "next lint"` (hoặc `eslint .` tùy bản Next).
- `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`.
- `.gitignore`: `node_modules`, `.next`, `out`, `public/templates`, `.superpowers`.
- `vitest.config.ts`: `environment: 'node'`, `include: ['tests/**/*.test.ts']`, alias `@` → `src`.

- [ ] **Step 1:** Dựng Next.js bằng `create-next-app` vào thư mục tạm (TypeScript, App Router, `src/`, ESLint, không Tailwind, alias `@/*`), chép file vào repo; cài thêm `vitest`, `sharp`, `lucide-react`, `@fontsource/anton`, `@fontsource/be-vietnam-pro`. Bỏ nội dung mẫu của create-next-app.
- [ ] **Step 2: Viết test fail** `tests/build-images.test.ts`:
  - `buildImages('templates', <thư mục tạm>)` trả về chứa `'two-buttons'`, `'this-is-fine'`, `'distracted-boyfriend'`.
  - metadata `two-buttons.webp`: `width === 1122 && height === 1402`, format `webp`.
  - `two-buttons-thumb.webp`: `width === 400`; dung lượng < 60 KB.
  - `two-buttons-og.jpg`: `width === 1200`, format `jpeg`.
- [ ] **Step 3:** `npm test` → FAIL (chưa có module).
- [ ] **Step 4:** Viết `scripts/build-images.mjs` (export `buildImages`; khi chạy trực tiếp gọi `buildImages('templates','public/templates')`). Bỏ qua file đích nếu mới hơn file nguồn.
- [ ] **Step 5:** `npm test` → PASS. `npm run build` → thành công; `out/index.html` và `out/templates/*.webp` tồn tại; `out/` không chứa `.png`.
- [ ] **Step 6:** Commit `chore: dựng Next.js static export và pipeline ảnh`.

### Task 2: Cấu hình template + hình học

**Files:**
- Create: `src/lib/types.ts`, `src/lib/templates.ts`, `src/lib/geometry.ts`
- Test: `tests/templates.test.ts`, `tests/geometry.test.ts`

**Interfaces:**
- Produces:
  - `TEMPLATES: TemplateDef[]`, `getTemplate(id: string): TemplateDef | undefined`, `imageSrc(id)`, `thumbSrc(id)`, `ogSrc(id)`
  - `toPixels(box: Box, width: number, height: number): Box` (đơn vị px)
  - `clampBox(box: Box): Box` — giữ `w,h`, kẹp `x ∈ [0, 1-w]`, `y ∈ [0, 1-h]`
  - `moveBox(box: Box, dxRatio: number, dyRatio: number): Box` = `clampBox` của box đã dịch

Khung chữ (đã đối chiếu ảnh thật; `maxFontSize` tỷ lệ chiều rộng ảnh):

| Template (`name`) | field id / label | x | y | w | h | style | align | maxFont |
|---|---|---|---|---|---|---|---|---|
| `this-is-fine` (“Mọi thứ vẫn ổn”) | `bubble` / Bong bóng thoại | 0.50 | 0.10 | 0.42 | 0.25 | plain | center | 0.07 |
| `two-buttons` (“Hai nút khó chọn”) | `left` / Nút trái | 0.05 | 0.235 | 0.37 | 0.115 | plain | center | 0.06 |
| | `right` / Nút phải | 0.565 | 0.235 | 0.39 | 0.115 | plain | center | 0.06 |
| | `person` / Người lau mồ hôi | 0.05 | 0.86 | 0.90 | 0.10 | outline | center | 0.07 |
| `distracted-boyfriend` (“Đứng núi này trông núi nọ”) | `other` / Cô gái áo đỏ | 0.03 | 0.55 | 0.30 | 0.15 | outline | center | 0.05 |
| | `boyfriend` / Chàng trai | 0.46 | 0.48 | 0.28 | 0.15 | outline | center | 0.05 |
| | `girlfriend` / Bạn gái | 0.73 | 0.55 | 0.25 | 0.15 | outline | center | 0.05 |

Kích thước gốc: two-buttons 1122×1402, this-is-fine 1254×1254, distracted-boyfriend 1536×1024. Field `person` mặc định trống (gợi ý cho field này là chuỗi rỗng). Mỗi template có ≥ 6 bộ `suggestions` tiếng Việt vui, không emoji (người làm tự viết).

- [ ] **Step 1: Viết test fail** `tests/templates.test.ts`:
  - `getTemplate('two-buttons')?.fields.length === 3`; `getTemplate('nope') === undefined`.
  - Mọi template, mọi field: `0 ≤ x`, `x + w ≤ 1`, `0 ≤ y`, `y + h ≤ 1`; id field duy nhất trong template; id template duy nhất.
  - Mọi `suggestions[i].length === fields.length`; có ≥ 6 bộ.
  - Không chuỗi nào trong `name`, `label`, `placeholder`, `suggestions` khớp `/\p{Extended_Pictographic}/u` (không emoji).
  - Mọi template có file `templates/<id>.png` và `width/height` khớp metadata sharp của PNG.
- [ ] **Step 2: Viết test fail** `tests/geometry.test.ts`:
  - `toPixels({x:0.5,y:0.25,w:0.5,h:0.5}, 1000, 800)` → `{x:500,y:200,w:500,h:400}`.
  - `clampBox({x:0.9,y:-0.1,w:0.3,h:0.2})` → `{x:0.7,y:0,w:0.3,h:0.2}` (so bằng `toBeCloseTo`).
  - `moveBox({x:0.1,y:0.1,w:0.2,h:0.2}, -0.5, 0.05)` → `{x:0,y:0.15,w:0.2,h:0.2}`.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Viết ba file theo Interfaces và bảng trên.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Commit `feat: cấu hình template và hàm hình học`.

### Task 3: Bố cục chữ (ngắt dòng + co chữ)

**Files:**
- Create: `src/lib/layout.ts`
- Test: `tests/layout.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Measure = (text: string, fontSize: number) => number; // độ rộng px
  layoutText(text: string, boxW: number, boxH: number,
             opts: { maxFontSize: number; minFontSize: number; measure: Measure }): LayoutResult
  innerBox(boxW: number, boxH: number): { w: number; h: number; pad: number }
  ```
  Tất cả đơn vị px. `text` đã viết hoa từ trước (layout không đổi chữ).

Thuật toán (bắt buộc):
1. `pad = PADDING_RATIO * boxH`; `innerW = boxW - 2*pad`, `innerH = boxH - 2*pad`.
2. Tách theo `\n` thành đoạn; mỗi đoạn ngắt tham lam theo khoảng trắng. Từ nào rộng hơn `innerW` thì bẻ theo grapheme (`Intl.Segmenter('vi', {granularity:'grapheme'})`) để không tách dấu khỏi chữ.
3. Tìm `fontSize` lớn nhất (số nguyên) trong `[minFontSize, maxFontSize]` sao cho mọi dòng ≤ `innerW` và `lines.length * fontSize * LINE_HEIGHT ≤ innerH`.
4. Không cỡ nào vừa → `minFontSize` với các dòng đã ngắt ở cỡ đó (phần tràn bị `drawMeme` cắt bằng clip).
5. Chuỗi rỗng / chỉ khoảng trắng → `{ fontSize: maxFontSize, lines: [], lineHeight }`.
`lineHeight = fontSize * LINE_HEIGHT`.

- [ ] **Step 1: Viết test fail** với `measure = (s, f) => [...new Intl.Segmenter().segment(s)].length * f * 0.5`:
  - `layoutText('', 200, 100, {maxFontSize:40,minFontSize:10,measure}).lines` → `[]`.
  - `'HI'` trong khung 400×200 → `fontSize === 40`, `lines` → `['HI']`.
  - Câu dài nhiều từ trong khung hẹp → `fontSize < 40`, mọi dòng `measure(line, fontSize) ≤ innerW`, tổng chiều cao ≤ innerH.
  - `'A\nB'` → `lines` → `['A','B']`.
  - **Review Focus 1:** `'X'.repeat(200)` trong khung 200×100 → mọi dòng vừa `innerW` ở `fontSize` trả về; không dòng nào rỗng.
  - **Review Focus 2:** chuỗi dạng NFD `'ỔN MÀ ỮNG ẪU'.normalize('NFD')` trong khung hẹp buộc bẻ ký tự → không dòng nào bắt đầu bằng dấu kết hợp (`/^\p{M}/u`).
  - Không vừa ở cỡ min → `fontSize === minFontSize`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Viết `layoutText`, `innerBox` + hằng số.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: hàm ngắt dòng và co chữ vừa khung`.

### Task 4: Vẽ meme lên canvas + trạng thái field

**Files:**
- Create: `src/lib/render.ts`, `src/lib/fields.ts`
- Test: `tests/render.test.ts`, `tests/fields.test.ts`

**Interfaces:**
- Consumes: `layoutText`, `innerBox`, hằng số (Task 3); `toPixels` (Task 2).
- Produces:
  - `MEME_FONT = '"Anton"'`
  - `drawMeme(ctx: CanvasRenderingContext2D, img: CanvasImageSource, tpl: TemplateDef, fields: FieldState[], scale: number): void` — canvas `tpl.width*scale × tpl.height*scale`. Vẽ ảnh phủ kín, rồi mỗi field có chữ: `text.toLocaleUpperCase('vi')`; `layoutText` với `maxFontSize = field.maxFontSize * tpl.width * scale`, `minFontSize = MIN_FONT_RATIO * tpl.width * scale`, `measure` dùng `ctx.measureText` sau khi đặt `ctx.font = \`${size}px ${MEME_FONT}\``. `ctx.save()` → `rect` + `clip` theo khung → vẽ → `ctx.restore()`. Khối chữ căn giữa dọc trong khung; ngang theo `align` (trong vùng inner). `textBaseline = 'middle'`, mỗi dòng đặt tại tâm ô dòng của nó. `outline`: `strokeText` màu `#000`, `lineWidth = fontSize*STROKE_RATIO`, `lineJoin='round'`, rồi `fillText` màu `field.color`. `plain`: chỉ `fillText`.
  - `PALETTE`, `initialFields(tpl): FieldState[]`, `resetField(tpl, f): FieldState` (box/maxFontSize về mặc định, giữ text và màu), `randomSuggestion(tpl, rand = Math.random): string[]`, `applySuggestion(fields, texts): FieldState[]`.

- [ ] **Step 1: Viết test fail** `tests/fields.test.ts`:
  - `initialFields(two-buttons)`: 3 phần tử, text rỗng, màu `#111111` cho `left`, `#FFFFFF` cho `person`.
  - `resetField` sau khi đổi box → box về cấu hình, `text` giữ nguyên.
  - `randomSuggestion(tpl, () => 0)` === `tpl.suggestions[0]`.
  - `applySuggestion` gán đúng text theo thứ tự field, giữ box và màu.
- [ ] **Step 2: Viết test fail** `tests/render.test.ts` với ctx giả ghi lại lệnh (`measureText` trả `{width: graphemes*size*0.5}`, đọc size từ `ctx.font`):
  - Field rỗng → không gọi `fillText`.
  - `this-is-fine`, text `'ổn mà'`, `scale=0.5` → `fillText` với `'ỔN MÀ'`; x nằm trong `[0.50*1254*0.5, 0.92*1254*0.5]`.
  - `scale=1` và `scale=0.5`: mọi toạ độ `fillText` của 0.5 ≈ một nửa của 1 (sai số ≤ 1px) — xem trước khớp ảnh xuất.
  - `outline` gọi `strokeText` trước `fillText`; `plain` không gọi `strokeText`.
  - `save`/`clip`/`restore` được gọi cho mỗi field có chữ.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Viết `render.ts` và `fields.ts`.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Commit `feat: vẽ meme lên canvas dùng chung cho xem trước và xuất ảnh`.

### Task 5: Layout, trang chủ, trang edit tĩnh, 404

**Files:**
- Create: `src/app/edit/[id]/page.tsx`, `src/app/not-found.tsx`, `src/components/TemplateCard.tsx`, `src/lib/meta.ts`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Test: `tests/meta.test.ts`

**Interfaces:**
- Consumes: `TEMPLATES`, `getTemplate`, `thumbSrc`, `ogSrc`.
- Produces:
  - `src/lib/meta.ts`: `staticParams(): { id: string }[]` (từ `TEMPLATES`), `templateMetadata(id: string): Metadata | null` — `title: \`${name} — meme.\``, `description` tiếng Việt, `openGraph.images: [{ url: ogSrc(id), width: 1200 }]`; id lạ → `null`.
  - `edit/[id]/page.tsx`: `export const dynamicParams = false`; `generateStaticParams = staticParams`; `generateMetadata` gọi `templateMetadata` (params là Promise trong Next mới — kiểm tra bằng Context7); id lạ → `notFound()`; render `<Editor id={id} />` (Editor tạm là placeholder ở task này, hoàn thiện ở Task 6).
  - `layout.tsx`: `<html lang="vi">`, import `@fontsource/anton/vietnamese-400.css`, `@fontsource/anton/latin-400.css`, Be Vietnam Pro 400/600/800 (vietnamese + latin), `globals.css`; `metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000')`. (Kiểm tra đường dẫn file subset của @fontsource.)
  - Trang chủ: tiêu đề lớn `meme.`, một dòng giới thiệu vui, lưới `TemplateCard` (`<Link href={\`/edit/${id}/\`}>` + `<img src={thumbSrc(id)} loading="lazy" width height alt={name}>` + tên). 1 cột trên điện thoại, 2 cột từ 600px, 3 cột từ 960px. Thẻ lắc nhẹ (`@keyframes wiggle`, xoay ±2°) khi `:hover` / `:focus-visible` / `:active`.
  - `not-found.tsx`: "Không tìm thấy meme này" + nút về trang chủ (icon Lucide `House`).
  - `globals.css`: biến màu, bo góc 16px, `@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation: none !important; transition: none !important } }`.

- [ ] **Step 1: Viết test fail** `tests/meta.test.ts`:
  - `staticParams()` có đúng 3 phần tử, gồm `{id:'this-is-fine'}`.
  - `templateMetadata('two-buttons')?.openGraph` có ảnh `/templates/two-buttons-og.jpg`.
  - **Review Focus 4:** `templateMetadata('khong-co') === null`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Viết các file theo Interfaces.
- [ ] **Step 4:** `npm test` → PASS; `npm run typecheck` và `npm run lint` → 0 lỗi; `npm run build` → `out/edit/two-buttons/index.html` và `out/404.html` tồn tại; HTML trang edit có `og:image`.
- [ ] **Step 5:** `npm run dev`, mở trong browser pane: thấy 3 thẻ; tab Network chỉ tải `*-thumb.webp`; `/edit/khong-co/` hiện trang 404 tiếng Việt.
- [ ] **Step 6:** Commit `feat: trang chủ, trang edit tĩnh và 404`.

### Task 6: Màn hình chỉnh sửa

**Files:**
- Create: `src/components/Editor.tsx`, `src/components/MemePreview.tsx`, `src/components/FieldPanel.tsx`

**Interfaces:**
- Consumes: `getTemplate`, `imageSrc`, `initialFields`, `resetField`, `randomSuggestion`, `applySuggestion`, `PALETTE`, `drawMeme`, `moveBox`.
- Produces:
  - `Editor` (`'use client'`) props `{ id: string }`; state `fields: FieldState[]`, `selectedId: string`; tải `imageSrc(id)` thành `HTMLImageElement` (`await img.decode()`), hiện khung skeleton cùng tỷ lệ ảnh khi chưa tải xong.
  - `MemePreview` props `{ tpl, img, fields, selectedId, onSelect(id), onMove(id, box) }`. Một `<canvas>` rộng theo container (`ResizeObserver`), `scale = cssWidth * devicePixelRatio / tpl.width`, vẽ lại bằng `drawMeme` khi `fields`/kích thước đổi và sau `document.fonts.ready`. Phủ lên mỗi field một `<button>` trong suốt đặt theo `%` của box (viền nét đứt khi được chọn / hover); `aria-label` = label của field.
  - Kéo: Pointer Events (`pointerdown` → `setPointerCapture`; `pointermove` → `onMove(id, moveBox(startBox, dx/cssWidth, dy/cssHeight))`), `touch-action: none` trên nút. Nhấn mà di chuyển < 4px → `onSelect(id)`.
  - `FieldPanel` props `{ tpl, fields, selectedId, onChange(fields), onSelect(id), inputRefs }`: mỗi field một `<label>` + `<textarea rows={2} placeholder>` (Enter = xuống dòng); focus textarea → `onSelect`; bấm chữ trên ảnh → Editor focus đúng textarea. Nút "Gợi ý vui" với icon Lucide `Dices`. Với field đang chọn: thanh trượt "Cỡ chữ" (`maxFontSize` 0.03–0.12, bước 0.005), các ô màu `PALETTE` (radio, `aria-label` = tên màu), nút "Về chỗ cũ" với icon `RotateCcw` (`resetField`).
  - Header: logo `meme.` + liên kết "Chọn ảnh khác" với icon `ArrowLeft` (về `/`).
- Bố cục: ≥ 900px hai cột (ảnh trái, bảng phải 360px). < 900px: ảnh trên, bảng dưới; `ExportBar` (Task 7) cố định ở đáy.

- [ ] **Step 1:** Viết ba component và nối vào `edit/[id]/page.tsx`.
- [ ] **Step 2:** `npm run typecheck`, `npm run lint` → 0 lỗi; `npm test` → PASS.
- [ ] **Step 3: Kiểm tra trong browser pane** (desktop và preset `mobile`), từng mục phải đạt:
  - Gõ ở ô nhập → chữ hiện ngay trên ảnh, viết hoa, Anton, đúng khung.
  - Gõ `ỔN MÀ, ỮNG ẪU` → dấu không bị cắt/đè (**Review Focus 2**).
  - Dán một chuỗi 200 ký tự liền → chữ co nhỏ, không tràn khung (**Review Focus 1**).
  - Bấm chữ trên ảnh → focus đúng ô nhập; kéo chữ ra mép → dừng ở mép ảnh; "Về chỗ cũ" trả về vị trí ban đầu.
  - Thanh cỡ chữ và màu đổi đúng field đang chọn; "Gợi ý vui" điền chữ.
  - Không có emoji nào trên màn hình.
- [ ] **Step 4:** Căn chỉnh lại bảng khung chữ (Task 2) nếu nhìn lệch so với ảnh thật; chạy lại `npm test`.
- [ ] **Step 5:** Commit `feat: màn hình chỉnh sửa với xem trước, kéo thả, cỡ chữ và màu`.

### Task 7: Xuất ảnh — Copy / Tải về / Chia sẻ + pháo giấy

**Files:**
- Create: `src/lib/export.ts`, `src/lib/confetti.ts`, `src/components/ExportBar.tsx`, `src/components/SaveOverlay.tsx`, `src/components/Toast.tsx`
- Modify: `src/components/Editor.tsx`
- Test: `tests/export.test.ts`

**Interfaces:**
- Consumes: `drawMeme`, `MEME_FONT`.
- Produces:
  - `renderFull(tpl, img: HTMLImageElement, fields): Promise<Blob>` — `await document.fonts.load(\`40px ${MEME_FONT}\`)`, `await document.fonts.ready`, `await img.decode()`; canvas `tpl.width × tpl.height`, `drawMeme(..., 1)`, `toBlob('image/png')`.
  - `fileName(id: string): string` → `meme-<id>.png`.
  - `isInAppBrowser(ua: string): boolean` — true nếu UA khớp `/Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\//i`.
  - `canShareFiles(nav: Pick<Navigator,'canShare'>, file: File): boolean` — `!!nav.canShare?.({ files: [file] })`.
  - `copyImage(blobPromise: Promise<Blob>, clipboard = globalThis.navigator?.clipboard): Promise<boolean>` — `clipboard.write([new ClipboardItem({'image/png': blobPromise})])` (truyền Promise để Safari giữ user gesture); không có clipboard / `ClipboardItem` hoặc lỗi → `false`.
  - `downloadBlob(blob, name): void` — `<a download>` + `URL.createObjectURL`, thu hồi URL sau 1s.
  - `shareImage(blob, name): Promise<'shared'|'cancelled'|'failed'>` (`AbortError` → `'cancelled'`).
  - `confetti(origin?: {x:number;y:number}): void` — canvas toàn màn hình `pointer-events:none`, ~80 hạt, ≤ 1.5s, tự gỡ; không làm gì khi `prefers-reduced-motion: reduce`.
- Hành vi `ExportBar` (props `{ tpl, img, fields }`), icon Lucide: Copy `Copy`, Tải về `Download`, Chia sẻ `Share2`:
  - **Copy:** in-app browser → mở `SaveOverlay`. Ngược lại `copyImage`; thành công → toast vui + `confetti`; thất bại → toast "Trình duyệt không cho copy, mình tải về giúp nhé" + `downloadBlob`.
  - **Tải về:** in-app browser → `SaveOverlay`. Ngược lại `downloadBlob` + toast + `confetti`.
  - **Chia sẻ:** chỉ hiện khi `canShareFiles` với một File PNG mẫu; `'failed'` → `SaveOverlay`.
  - Nút bị vô hiệu + chữ "Đang ghép ảnh…" trong lúc `renderFull` chạy.
  - `SaveOverlay`: lớp phủ toàn màn hình, `<img>` ảnh ghép (object URL), dòng "Nhấn giữ ảnh để lưu", nút Đóng (icon `X`); `Esc` đóng; focus vào nút Đóng khi mở.

- [ ] **Step 1: Viết test fail** `tests/export.test.ts`:
  - `fileName('two-buttons')` === `'meme-two-buttons.png'`.
  - `isInAppBrowser` true với UA chứa `Zalo/`, `FBAN/FBIOS`, `Messenger`; false với UA Chrome Android và Safari iOS thường.
  - `canShareFiles({}, f)` === false; `canShareFiles({canShare: () => true}, f)` === true.
  - **Review Focus 5:** `copyImage(p, { write: () => Promise.reject(new Error('denied')) })` → `false` (không throw); `copyImage(p, undefined)` → `false`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Viết các file; nối `ExportBar` vào `Editor`.
- [ ] **Step 4:** `npm test` → PASS; `npm run typecheck`, `npm run lint` → 0 lỗi.
- [ ] **Step 5: Kiểm tra trong browser pane:**
  - **Review Focus 3:** tải lại trang edit, bấm Tải về ngay → file `meme-<id>.png` đúng kích thước gốc, chữ Anton, có ảnh nền, không watermark (kiểm tra bằng cách render blob ra data URL và xem).
  - So ảnh xuất với xem trước: vị trí, ngắt dòng, cỡ chữ khớp.
  - Copy thành công có pháo giấy + toast; giả lập reduced-motion → không có pháo giấy.
  - Mở `SaveOverlay` (giả lập in-app) → hiện ảnh và chữ hướng dẫn; Esc đóng.
- [ ] **Step 6:** Commit `feat: copy, tải về, chia sẻ ảnh meme kèm pháo giấy`.

### Task 8: Docker + hoàn thiện

**Files:**
- Create: `Dockerfile`, `nginx.conf`, `.dockerignore`, `README.md`

**Interfaces:**
- `Dockerfile` hai tầng: `node:22-alpine` (`npm ci`, `ARG NEXT_PUBLIC_SITE_URL`, `npm run build`) → `nginx:alpine` chép `out/` vào `/usr/share/nginx/html` và `nginx.conf`.
- `nginx.conf`: `listen 80`; `try_files $uri $uri/ $uri.html =404`; `error_page 404 /404.html`; `gzip on` cho html/css/js; `/_next/static/` và `/templates/` → `Cache-Control: public, max-age=31536000, immutable`; HTML → `no-cache`.
- `.dockerignore`: `node_modules`, `.next`, `out`, `public/templates`, `.git`, `.superpowers`.

- [ ] **Step 1:** Viết ba file Docker/nginx.
- [ ] **Step 2:** `docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:8080 -t meme-creator .` → thành công; `docker run -d -p 8080:80 meme-creator`; `curl -sI localhost:8080/` → 200; `curl -sI localhost:8080/edit/two-buttons/` → 200; `curl -s -o /dev/null -w '%{http_code}' localhost:8080/edit/khong-co/` → 404 và nội dung là trang 404 tiếng Việt (**Review Focus 4**); `curl -sI localhost:8080/templates/two-buttons.webp` có header cache dài. Dừng container.
- [ ] **Step 3:** Rà a11y: mọi nút/ô nhập có nhãn tiếng Việt; Tab đi qua được toàn bộ luồng (chọn template → gõ → Tải về); focus nhìn thấy rõ. Rà không còn emoji: `grep -rP '\p{Extended_Pictographic}' src` → không kết quả.
- [ ] **Step 4:** Lighthouse mobile cho trang chủ trên container → Performance ≥ 90.
- [ ] **Step 5:** `npm test`, `npm run typecheck`, `npm run lint` → PASS / 0 lỗi.
- [ ] **Step 6:** `README.md`: cách chạy (`npm run dev`), cách thêm template, cách build/chạy Docker, và danh sách kiểm thử thủ công trên thiết bị thật (Chrome Android, Safari iOS, trình duyệt trong Zalo và Messenger: Copy, Tải về, Chia sẻ, overlay, ảnh xem trước khi gửi link).
- [ ] **Step 7:** Commit `chore: Docker nginx và README`.

Deploy lên VPS **không** nằm trong plan: hỏi chủ dự án trước, rồi dùng skill `vps-docker-deploy`.
