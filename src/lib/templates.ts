import type { TemplateDef } from "./types";

/**
 * Every meme template. To add one: drop `<id>.png` into `templates/`
 * and add an entry here. Boxes are ratios (0–1) of the image.
 */
export const TEMPLATES: TemplateDef[] = [
  {
    id: "this-is-fine",
    name: "Mọi thứ vẫn ổn",
    width: 1254,
    height: 1254,
    fields: [
      {
        id: "bubble",
        label: "Bong bóng thoại",
        box: { x: 0.5, y: 0.1, w: 0.42, h: 0.25 },
        style: "plain",
        align: "center",
        placeholder: "Mọi thứ vẫn ổn",
        maxFontSize: 0.07,
      },
    ],
    suggestions: [
      ["Deadline mai nộp, giờ mới mở máy. Ổn."],
      ["Lương chưa về, ví đã rỗng. Vẫn ổn."],
      ["Code chạy trên máy em mà"],
      ["Sếp seen tin nhắn từ hôm qua. Không sao."],
      ["Chỉ là thứ Hai thôi mà"],
      ["Nhóm chat đang cãi nhau, mình uống cà phê"],
      ["Hết pin, hết tiền, hết kiên nhẫn. Ổn áp."],
    ],
  },
  {
    id: "two-buttons",
    name: "Hai nút khó chọn",
    width: 1122,
    height: 1402,
    fields: [
      {
        id: "left",
        label: "Nút trái",
        box: { x: 0.05, y: 0.235, w: 0.37, h: 0.115 },
        style: "plain",
        align: "center",
        placeholder: "Lựa chọn 1",
        maxFontSize: 0.06,
      },
      {
        id: "right",
        label: "Nút phải",
        box: { x: 0.565, y: 0.235, w: 0.39, h: 0.115 },
        style: "plain",
        align: "center",
        placeholder: "Lựa chọn 2",
        maxFontSize: 0.06,
      },
      {
        id: "person",
        label: "Người lau mồ hôi",
        box: { x: 0.05, y: 0.86, w: 0.9, h: 0.1 },
        style: "outline",
        align: "center",
        placeholder: "Để trống cũng được",
        maxFontSize: 0.07,
      },
    ],
    suggestions: [
      ["Ngủ sớm", "Lướt thêm 5 phút", ""],
      ["Ăn kiêng", "Trà sữa full topping", ""],
      ["Làm bài tập", "Xem nốt tập phim", ""],
      ["Tiết kiệm tiền", "Sale 12.12", ""],
      ["Trả lời tin nhắn", "Để seen", ""],
      ["Đi tập gym", "Nằm nghĩ về việc đi tập gym", ""],
      ["Sửa bug", "Đổi tên bug thành tính năng", "Lập trình viên"],
    ],
  },
  {
    id: "distracted-boyfriend",
    name: "Đứng núi này trông núi nọ",
    width: 1536,
    height: 1024,
    fields: [
      {
        id: "other",
        label: "Cô gái áo đỏ",
        box: { x: 0.03, y: 0.55, w: 0.3, h: 0.15 },
        style: "outline",
        align: "center",
        placeholder: "Thứ mới lạ",
        maxFontSize: 0.05,
      },
      {
        id: "boyfriend",
        label: "Chàng trai",
        box: { x: 0.46, y: 0.48, w: 0.28, h: 0.15 },
        style: "outline",
        align: "center",
        placeholder: "Tôi",
        maxFontSize: 0.05,
      },
      {
        id: "girlfriend",
        label: "Bạn gái",
        box: { x: 0.73, y: 0.55, w: 0.25, h: 0.15 },
        style: "outline",
        align: "center",
        placeholder: "Thứ đang có",
        maxFontSize: 0.05,
      },
    ],
    suggestions: [
      ["Dự án mới", "Tôi", "Dự án chưa làm xong"],
      ["Framework mới ra", "Lập trình viên", "Code đang chạy ổn"],
      ["Đồ ăn đêm", "Tôi lúc 11 giờ", "Kế hoạch giảm cân"],
      ["Điện thoại đời mới", "Ví tiền của tôi", "Điện thoại còn tốt"],
      ["Phim mới ra", "Tôi", "Bộ phim đang xem dở"],
      ["Ngủ thêm", "Tôi lúc 7 giờ sáng", "Báo thức"],
      ["Khóa học mới", "Tôi", "Năm khóa học đã mua chưa học"],
    ],
  },
];

export function getTemplate(id: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export const imageSrc = (id: string) => `/templates/${id}.webp`;
export const thumbSrc = (id: string) => `/templates/${id}-thumb.webp`;
export const ogSrc = (id: string) => `/templates/${id}-og.jpg`;
