import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Listing, ListingFallback, PageHead, ProductGrid, ProductMorph, ProductVisual, Sidebar, SubNav } from "@/components/catalog";
import { Gallery, Zoom } from "@/components/gallery";
import { Icon, iconOr } from "@/components/icons";
import { LeadForm } from "@/components/lead-form";
import { YouTube } from "@/components/youtube";
import { categories, getCategory, subName } from "@/lib/catalog";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate, getPost } from "@/lib/posts";
import { getProduct, getProducts, isSubIndexable, relatedProducts, subProductCount } from "@/lib/products";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd, pageMeta, site } from "@/lib/site";

// Một route cho cả danh mục con (/thiet-bi-day-nghe/phong-thuc-hanh-dien-tu) và sản phẩm (/thiet-bi-day-nghe/<san-pham>), giống URL site gốc.
export const generateStaticParams = () => [
  ...categories.flatMap((c) => c.subs.map((s) => ({ category: c.slug, slug: s.slug }))),
  ...getProducts().map((p) => ({ category: p.category, slug: p.slug })),
];

function resolve(category: string, slug: string) {
  const c = getCategory(category);
  const sub = c?.subs.find((s) => s.slug === slug);
  const product = !sub ? getProduct(slug) : undefined;
  if (!c || (!sub && product?.category !== category)) return null;
  return { c, sub, product };
}

export async function generateMetadata({ params }: PageProps<"/[category]/[slug]">): Promise<Metadata> {
  const { category, slug } = await params;
  const r = resolve(category, slug);
  if (!r) return {};
  const path = `/${category}/${slug}`;
  if (r.sub) {
    const n = subProductCount(r.c.slug, r.sub.slug);
    return {
      ...pageMeta(r.sub.name, `${r.sub.name}: ${n} thiết bị do xưởng tự thiết kế, sản xuất tại Việt Nam. Lắp đặt, bàn giao và bảo hành toàn quốc.`, path, "website", undefined, r.c.name),
      ...(!isSubIndexable(r.c.slug, r.sub.slug) && { robots: { index: false, follow: true } }),
    };
  }
  const p = r.product!;
  return pageMeta(p.name, productDescription(p, subName(r.c, p.sub) ?? r.c.name), path, "website", p.images?.[0], r.c.name);
}

// Mô tả hiện dưới tiêu đề trên Google. Tóm tắt chỉ lặp lại tên (hoặc trống) thì lấy đoạn đầu bài mô tả, cuối cùng mới dùng câu mẫu.
function productDescription(p: NonNullable<ReturnType<typeof getProduct>>, group: string) {
  const fallback = `${p.name} (mã ${p.model}) – ${group}. Sản xuất tại Việt Nam, giao hàng và lắp đặt toàn quốc. Gọi ${site.phoneDisplay} để nhận báo giá.`;
  if (p.summary && p.summary.length >= 80) return p.summary;
  const text = (p.description ?? "")
    .replace(/[#*_>`[\]|]|\(.*?\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 80) return fallback;
  return text.length <= 160 ? text : text.slice(0, text.lastIndexOf(" ", 157)) + "…";
}

export default async function Page({ params, searchParams }: PageProps<"/[category]/[slug]">) {
  const { category, slug } = await params;
  const r = resolve(category, slug);
  if (!r) notFound(); // đường dẫn cũ đã được src/proxy.ts chuyển hướng trước khi tới đây
  const { c, sub, product } = r;

  if (sub) {
    return (
      <>
        <PageHead title={sub.name} crumbs={[{ href: `/${c.slug}`, label: c.name }, { label: sub.name }]} />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[280px_1fr]">
          <JsonLd data={breadcrumbLd([{ name: c.name, path: `/${c.slug}` }, { name: sub.name, path: `/${c.slug}/${sub.slug}` }])} />
          <Sidebar active={c.slug} activeSub={sub.slug} />
          <div className="min-w-0">
            <SubNav category={c.slug} active={sub.slug} />
            <Suspense fallback={<ListingFallback />}>
              <Listing basePath={`/${c.slug}/${sub.slug}`} category={c.slug} sub={sub.slug} searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </>
    );
  }

  const p = product!;
  const subLabel = subName(c, p.sub);
  const highlights = p.highlights?.length ? p.highlights : (c.highlights ?? []);
  const specs: [string, string][] = [
    ["Mã sản phẩm", p.model],
    ["Danh mục", subLabel ?? c.name],
    // Các dòng còn lại nhập trong CMS (Thông số kỹ thuật) của từng sản phẩm.
    ...(p.specs ?? []).map((s): [string, string] => [s.label, s.value]),
  ];
  const posts = (p.relatedPosts ?? []).map((s) => getPost(s)!);

  return (
    <>
      <div className="border-b border-line bg-panel">
        <nav aria-label="Đường dẫn" className="mx-auto max-w-7xl px-4 py-3 text-sm text-steel">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
            <li className="flex items-center gap-1.5"><Icon name="chevron" className="size-3" /><Link href={`/${c.slug}`} className="hover:text-ink">{c.name}</Link></li>
            {p.sub && subLabel && (
              <li className="flex items-center gap-1.5"><Icon name="chevron" className="size-3" /><Link href={`/${c.slug}/${p.sub}`} className="hover:text-ink">{subLabel}</Link></li>
            )}
          </ol>
        </nav>
      </div>

      {/* Google chỉ chấp nhận Product khi có offers (giá); sản phẩm "Liên hệ" thì bỏ để không bị báo lỗi. */}
      {p.price && <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        sku: p.model,
        category: subLabel ?? c.name,
        description: p.summary || `${p.name} – ${c.intro}`,
        url: `${site.url}/${c.slug}/${p.slug}`,
        ...(p.images?.length && { image: p.images.map((i) => site.url + i) }),
        brand: { "@type": "Brand", name: site.name },
        manufacturer: { "@id": `${site.url}/#org` },
        offers: {
          "@type": "Offer",
          price: p.price,
          priceCurrency: "VND",
          availability: "https://schema.org/InStock",
          itemCondition: "https://schema.org/NewCondition",
          url: `${site.url}/${c.slug}/${p.slug}`,
          seller: { "@id": `${site.url}/#org` },
        },
      }} />}
      <JsonLd data={breadcrumbLd([
        { name: c.name, path: `/${c.slug}` },
        ...(p.sub && subLabel ? [{ name: subLabel, path: `/${c.slug}/${p.sub}` }] : []),
        { name: p.name, path: `/${c.slug}/${p.slug}` },
      ])} />
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          {p.images && p.images.length > 1 ? (
            <Gallery images={p.images} alt={p.name} slug={p.slug} />
          ) : (
            <ProductMorph slug={p.slug}>
              <Zoom className="self-start">
                <ProductVisual product={p} className="aspect-square border border-line" sizes="(min-width:1024px) 1200px, 100vw" priority />
              </Zoom>
            </ProductMorph>
          )}

          <div>
            <p className="font-mono text-sm text-steel">{p.model}</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight md:text-[2.25rem]">{p.name}</h1>
            {p.summary && <p className="mt-3 leading-relaxed text-steel">{p.summary}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <p>Giá: <span className="text-xl font-bold text-brand">{p.price ? `${p.price.toLocaleString("vi-VN")} ₫` : "Liên hệ"}</span></p>
              <p className="flex items-center gap-1.5 text-sm text-green-700"><span className="size-2 rounded-full bg-green-600" />Còn hàng</p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href="#bao-gia" className="flex h-14 flex-col items-center justify-center rounded-md bg-brand text-white hover:bg-brand-dark">
                <span className="font-semibold">Nhận báo giá</span>
                <span className="text-xs text-white/80">Để lại số điện thoại, tư vấn miễn phí</span>
              </a>
              <a href={`tel:${site.phone}`} className="flex h-14 items-center justify-center gap-2 rounded-md border-2 border-ink font-semibold hover:bg-ink hover:text-white">
                <Icon name="phone" className="size-5" />Gọi {site.phoneDisplay}
              </a>
            </div>

            {highlights.length > 0 && (
              <ul className="mt-6 grid gap-3 border-y border-line py-5 text-sm sm:grid-cols-2">
                {highlights.map((h) => {
                  const { text, icon } = typeof h === "string" ? { text: h, icon: undefined } : h;
                  return <li key={text} className="flex gap-2.5"><Icon name={iconOr(icon, "shield")} className="size-5 shrink-0 text-brand" />{text}</li>;
                })}
              </ul>
            )}

            <h2 className="mt-6 font-semibold">Thông số chung</h2>
            <dl className="mt-3 divide-y divide-line border border-line text-sm">
              {specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5">
                  <dt className="text-steel">{k}</dt>
                  <dd className={k === "Mã sản phẩm" ? "font-mono" : ""}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_400px]">
          <section>
            <h2 className="border-b-2 border-ink pb-3 text-xl font-bold">Mô tả sản phẩm</h2>
            {p.description ? (
              // Markdown do biên tập viên nhập trong CMS (người có quyền ghi repo), không phải dữ liệu khách.
              <div className="prose-vi mt-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.description) }} />
            ) : (
            <div className="prose-vi mt-5">
              <p>{p.name} do {site.legalName} thiết kế và sản xuất tại xưởng Bát Tràng, Hà Nội.</p>
              <p>{c.intro}</p>
              <p>Cấu hình chi tiết, tài liệu kỹ thuật và bài thực hành kèm theo được gửi cùng báo giá. Liên hệ để được tư vấn phương án phù hợp với nhu cầu của đơn vị bạn.</p>
            </div>
            )}
            {/* Video YouTube nhập trong CMS, nằm ngay dưới mô tả. */}
            {p.videos?.length ? (
              <div className="mt-8 grid gap-6">
                {p.videos.map((id, n) => (
                  <YouTube key={id} id={id} title={p.videos!.length > 1 ? `${p.name} – video ${n + 1}` : `Video ${p.name}`} />
                ))}
              </div>
            ) : null}
          </section>

          {/* self-start: không giãn theo cột mô tả (mô tả + video dài thì form thành khối đen trống); màn rộng thì dính khi cuộn. */}
          <section id="bao-gia" className="scroll-mt-32 self-start bg-ink p-6 text-white md:p-8 lg:sticky lg:top-28">
            <h2 className="text-xl font-bold">Nhận báo giá thiết bị</h2>
            <p className="mt-1 text-sm text-white/70">Chúng tôi gọi lại trong giờ làm việc để xác nhận cấu hình và gửi báo giá.</p>
            <div className="mt-5">
              <LeadForm kind="order" product={`${p.model} – ${p.name}`} submitLabel="Gửi yêu cầu báo giá" dark />
            </div>
          </section>
        </div>

        {posts.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 border-b-2 border-ink pb-3 text-xl font-bold">Bài viết liên quan</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {posts.map((o) => (
                <li key={o.slug}>
                  <Link href={`/tin-tuc/${o.slug}`} className="group block">
                    {o.image && (
                      <div className="relative mb-3 aspect-video overflow-hidden bg-panel">
                        <Image src={o.image} alt="" fill sizes="(min-width:768px) 400px, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                      </div>
                    )}
                    <p className="text-sm text-steel"><time dateTime={o.date}>{formatDate(o.date)}</time> · {o.topic}</p>
                    <h3 className="mt-1 font-semibold leading-snug group-hover:text-brand">{o.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-16">
          <h2 className="mb-6 border-b-2 border-ink pb-3 text-xl font-bold">Sản phẩm tương tự</h2>
          <ProductGrid items={relatedProducts(p)} />
        </section>
      </div>
    </>
  );
}
