import { NextResponse, type NextRequest } from "next/server";
import data from "../content/categories.json";
import redirects from "../content/redirects.json";

type Cat = { id?: string; slug: string; subs?: { id?: string; slug: string }[] };
const categories = data as Cat[];
// Sản phẩm đổi tên file (= đổi đường dẫn): slug cũ → slug mới, link cũ chuyển hướng 301.
const productRedirects: Record<string, string> = redirects;

// Đổi đường dẫn danh mục / danh mục con trong CMS → link cũ chuyển hướng 301 sang link mới.
// Danh mục, danh mục con có sẵn dùng id = đường dẫn gốc, nên link cũ luôn tra ra được.
export function proxy(req: NextRequest) {
  const [, first, second, ...rest] = req.nextUrl.pathname.split("/");
  if (!first) return;
  const c = categories.find((x) => x.slug === first) ?? categories.find((x) => x.id === first);
  if (!c) return;
  const subs = c.subs ?? [];
  const s = second && !subs.some((x) => x.slug === second) ? subs.find((x) => x.id === second) : undefined;
  const moved = second ? productRedirects[second] : undefined;
  if (c.slug === first && !s && !moved) return;
  const url = req.nextUrl.clone();
  url.pathname = "/" + [c.slug, s?.slug ?? moved ?? second, ...rest].filter(Boolean).join("/");
  return NextResponse.redirect(url, 301);
}

// Bỏ qua file tĩnh, ảnh, /_next, /admin.
export const config = { matcher: ["/((?!_next/|admin|uploads/|.*\\..*).*)"] };
