import categoriesData from "../../content/categories.json";

export type Category = {
  id?: string; // mã cố định do CMS tự sinh; sản phẩm liên kết qua mã này nên đổi tên/đường dẫn không làm đứt liên kết
  slug: string;
  name: string;
  icon: IconName;
  intro: string;
  heroTitle?: string; // tiêu đề đầu trang chủ khi slide mặt bằng xưởng hiện danh mục này
  heroText?: string; // mô tả dưới tiêu đề đó
  slideImage?: string; // ảnh slide trang chủ trong /uploads; trống thì vẽ mặt bằng xưởng
  highlights: Highlight[];
  subs: { id?: string; slug: string; name: string; icon?: IconName }[];
};

// Điểm nổi bật: dữ liệu cũ là chuỗi, mới là { text, icon }; icon trống/lạ thì dùng khiên.
export type Highlight = string | { text: string; icon?: string };

export type IconName = "chip" | "conveyor" | "gear" | "cabinet" | "box" | "wave" | "robot" | "gauge" | "motor" | "car" | "bolt" | "bulb" | "snow" | "drop";

export type Product = {
  slug: string;
  name: string;
  category: string;
  sub?: string;
  model: string;
  isNew?: boolean;
  featured?: boolean;
  bestseller?: boolean;
  project?: boolean; // hiện ở mục "Dự án kỹ thuật" trang chủ
  projectOrder?: number; // thứ tự trong mục đó, nhỏ trước; trống = sau cùng
  price?: number; // VNĐ; trống = "Liên hệ" (khi đó không xuất dữ liệu Product cho Google)
  date: string; // YYYY-MM-DD, dùng cho sắp xếp "Mới nhất"
  images?: string[]; // đường dẫn trong /public, ví dụ "/uploads/plc-s7-1200.jpg"; ảnh đầu = ảnh đại diện
  videos?: string[]; // mã video YouTube (11 ký tự), hiện dưới mục "Mô tả sản phẩm"
  summary?: string; // mô tả ngắn dưới tên + meta description
  description?: string; // Markdown, mục "Mô tả sản phẩm"
  highlights?: Highlight[]; // điểm nổi bật riêng; trống thì dùng của danh mục
  specs?: { label: string; value: string }[]; // thêm vào "Thông số chung"
  relatedProducts?: string[]; // slug, thay cho danh sách tự động
  relatedPosts?: string[]; // slug bài viết
};

// Danh mục sửa trong CMS (/admin → Danh mục). Import tĩnh (không dùng fs) vì file này chạy cả ở trình duyệt (mobile-nav).
export const categories = categoriesData as Category[];

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
// Danh mục cũ có id = đường dẫn gốc, nên link cũ sau khi đổi đường dẫn vẫn tìm ra được để chuyển hướng.
export const getCategoryById = (id: string) => categories.find((c) => (c.id ?? c.slug) === id);

export function subName(category: Category, sub?: string) {
  return category.subs.find((s) => s.slug === sub)?.name;
}

export const SORTS = { "moi-nhat": "Mới nhất", "ten-a-z": "Tên A → Z" } as const;
export type Sort = keyof typeof SORTS;
