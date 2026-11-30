import type { Metadata } from "next";
import policiesData from "../../content/policies.json";
import siteData from "../../content/site.json";
import { categories } from "./catalog";

// Thông tin công ty: sửa trong CMS (/admin → Cài đặt → Thông tin công ty) là đổi trên toàn site.
export const site = siteData;

// Menu: danh mục lấy từ CMS theo đúng thứ tự trong CMS (desktop gom vào mục "Sản phẩm", mobile liệt kê từng danh mục).
export const nav: { href: string; label: string; category?: string }[] = [
  { href: "/", label: "Trang chủ" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
  ...categories.map((c) => ({ href: `/${c.slug}`, label: c.name, ...(c.subs.length && { category: c.slug }) })),
  { href: "/tin-tuc", label: "Tin tức" },
  { href: "/tuyen-dung", label: "Tuyển dụng" },
  { href: "/lien-he", label: "Liên hệ" },
];

// Chính sách ở chân trang (/chinh-sach/<slug>); `body` là Markdown.
export const policies: Record<string, { title: string; body: string }> = Object.fromEntries(policiesData.map(({ slug, ...p }) => [slug, p]));


export function pageMeta(
  title: string,
  description: string,
  path: string,
  type: "website" | "article" = "website",
  image?: string,
): Metadata {
  const images = [image ?? "/logo.png"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, locale: "vi_VN", siteName: site.name, title, description, url: path, images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images },
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${site.url}/#org`,
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  logo: `${site.url}/logo.png`,
  image: `${site.url}/logo.png`,
  telephone: site.phone,
  email: site.email,
  ...(site.taxCode && { taxID: site.taxCode }),
  address: { "@type": "PostalAddress", streetAddress: site.address, addressCountry: "VN" },
  sameAs: [site.facebook, site.youtube],
};

// Tên website hiển thị trên Google (site name).
export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: site.name,
  alternateName: ["ADS", "ADS Tech", site.legalName],
  url: `${site.url}/`,
  publisher: { "@id": `${site.url}/#org` },
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Trang chủ", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: site.url + it.path,
    })),
  };
}
