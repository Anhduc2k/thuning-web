import Image from "next/image";
import Link from "next/link";
import { ProductGrid, Sidebar } from "@/components/catalog";
import { BannerSlider } from "@/components/banner-slider";
import { Icon } from "@/components/icons";
import { categories } from "@/lib/catalog";
import { getProducts, getProjects } from "@/lib/products";
import { formatDate, getPosts } from "@/lib/posts";
import { JsonLd } from "@/components/json-ld";
import { pageMeta, site, websiteLd } from "@/lib/site";

export const metadata = {
  ...pageMeta(`${site.name} – ${site.tagline}`, `${site.legalName}: ${site.tagline}. Thiết kế, chế tạo tại xưởng, lắp đặt và giao hàng toàn quốc.`, "/"),
  title: { absolute: `${site.name} – ${site.tagline}` },
};

const promises = [
  { icon: "truck", title: "Giao hàng toàn quốc", text: "Đóng kiện, vận chuyển và lắp đặt toàn quốc" },
  { icon: "chat", title: "Tư vấn cấu hình miễn phí", text: "Theo dây chuyền thực tế" },
  { icon: "tag", title: "Hỗ trợ 24/7", text: "Kỹ sư giỏi giàu kinh nghiệm hỗ trợ 24/7" },
  { icon: "shield", title: "Bảo hành dài hạn", text: "Linh kiện công nghiệp, có sẵn vật tư thay thế" },
] as const;

// Banner trang chủ (public/uploads/banner), mỗi ảnh dẫn tới danh mục tương ứng.
const banners = [
  { src: "/uploads/banner/banner-1.jpg", href: "/robot-xep-do", alt: "Giải pháp Robot xếp dỡ Pallet do kỹ sư Việt Nam thiết kế" },
  { src: "/uploads/banner/banner-2.png", href: "/tu-dien-bang-dien", alt: "Tủ điện, bảng điện" },
  { src: "/uploads/banner/banner-3.jpg", href: "/bien-tan-easypower", alt: "Biến tần EasyPower – tải nặng bền bỉ" },
  { src: "/uploads/banner/banner-4.jpg", href: "/che-tao-may", alt: "Chế tạo máy" },
  { src: "/uploads/banner/banner-5.png", href: "/co-khi-che-tao-may", alt: "Hộp số servo" },
];

export default function Home() {
  const newest = getProducts().filter((p) => p.isNew).slice(0, 9);
  const vocational = categories[0];
  const projects = getProjects();

  return (
    <>
      <BannerSlider banners={banners} />
      <JsonLd data={websiteLd} />
      <section className="border-b border-line">
        <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <li key={p.title} className="reveal flex gap-4">
              <Icon name={p.icon} className="size-8 shrink-0 text-brand" />
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-0.5 text-sm text-steel">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Section title="Sản phẩm mới" href="/thiet-bi-day-nghe" more="Xem tất cả sản phẩm mới" aside={<Sidebar />}>
        <ProductGrid items={newest} cols={3} />
      </Section>

      <section className="bg-panel">
        <div className="mx-auto max-w-7xl px-4 py-16">
          {/* Tiêu đề + mô tả lấy từ danh mục đầu tiên (CMS), cùng kiểu vạch đen với các mục khác. */}
          <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b-2 border-ink pb-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-brand">Giải pháp robot</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{vocational.name}</h2>
              <p className="mt-3 leading-relaxed text-steel">{vocational.intro}</p>
            </div>
            <Link href={`/${vocational.slug}`} className="group -my-2 inline-flex items-center gap-1 py-2 text-sm font-semibold text-brand hover:underline">
              Xem tất cả giải pháp<Icon name="chevron" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
            {vocational.subs.map((s, i) => {
              const items = getProducts().filter((p) => p.sub === s.slug);
              // Ảnh đại diện: ảnh đầu của sản phẩm đầu tiên có ảnh; không có thì dùng biểu tượng trên nền giấy can.
              const image = items.find((p) => p.images?.length)?.images?.[0];
              return (
                <li key={s.slug} className="reveal">
                  <Link href={`/${vocational.slug}/${s.slug}`} className="group flex h-full flex-col overflow-hidden border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-lg">
                    <div className="relative aspect-[4/3] overflow-hidden border-b border-line">
                      {image ? (
                        <Image src={image} alt="" fill sizes="(min-width:1280px) 250px, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="bg-drafting grid h-full place-items-center">
                          <Icon name={s.icon || "robot"} className="size-14 stroke-[1.2] text-drafting transition-transform duration-300 group-hover:scale-110" />
                        </div>
                      )}
                      <span className="absolute left-0 top-0 bg-white px-2 py-1 font-mono text-xs text-steel">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-semibold leading-snug first-letter:uppercase group-hover:text-brand">{s.name}</h3>
                      <p className="mt-auto flex items-center justify-between pt-4 text-sm text-steel">
                        {items.length} thiết bị
                        <Icon name="chevron" className="size-3.5 text-brand transition-transform group-hover:translate-x-1" />
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Dự án kỹ thuật</h2>
          </div>
          {/* Bật/tắt và thứ tự: CMS → Sản phẩm → "Hiện ở mục Dự án kỹ thuật", "Thứ tự trong Dự án kỹ thuật". */}
          <ul className="grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.category}/${p.slug}`} className="group grid h-full overflow-hidden rounded-lg border border-line bg-panel transition duration-300 hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-[0_16px_32px_-16px_rgb(22_33_43/0.35)] sm:grid-cols-2">
                  <div className="relative aspect-[4/3] overflow-hidden bg-white sm:aspect-auto sm:min-h-56">
                    {p.images?.[0] ? (
                      <Image src={p.images[0]} alt={p.name} fill sizes="(min-width:1024px) 320px, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    ) : (
                      <div className="bg-drafting grid h-full place-items-center">
                        <Icon name="robot" className="size-14 stroke-[1.2] text-drafting" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col p-5 md:p-6">
                    <h3 className="text-lg font-semibold leading-snug transition-colors group-hover:text-brand">{p.name}</h3>
                    {p.summary && <p className="mt-3 line-clamp-2 leading-relaxed text-steel">{p.summary}</p>}
                    <p className="mt-auto flex items-center justify-between pt-5 text-sm text-steel">
                      Xem chi tiết
                      <span className="grid size-9 place-items-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-1">
                        <Icon name="chevron" className="size-3.5" />
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Section title="Tin tức và hướng dẫn" href="/tin-tuc" more="Xem tất cả bài viết">
        <div className="grid gap-8 md:grid-cols-3">
          {getPosts().slice(0, 3).map((p) => (
            <article key={p.slug} className="reveal">
              <Link href={`/tin-tuc/${p.slug}`} className="group block">
                {p.image && (
                  <div className="relative mb-4 aspect-video overflow-hidden bg-panel">
                    <Image src={p.image} alt="" fill sizes="(min-width:768px) 400px, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                )}
                <p className="text-sm text-steel"><time dateTime={p.date}>{formatDate(p.date)}</time> · {p.topic}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug group-hover:text-brand">{p.title}</h3>
                <p className="mt-2 line-clamp-3 leading-relaxed text-steel">{p.excerpt}</p>
              </Link>
            </article>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="reveal grid gap-8 bg-ink p-8 text-white md:grid-cols-[1fr_auto] md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Xem thiết bị chạy thực tế</h2>
            <p className="mt-3 max-w-xl text-white/70">Video vận hành máy và mô hình thực hành được cập nhật trên kênh YouTube của xưởng.</p>
          </div>
          <a href={site.youtube} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center rounded-md bg-white px-6 font-semibold text-ink hover:bg-signal">
            Mở kênh YouTube
          </a>
        </div>
      </section>
    </>
  );
}

// `aside`: cột trái (danh mục sản phẩm) như trang danh mục; trên mobile xuống dưới danh sách.
function Section({ title, href, more, aside, children }: { title: string; href: string; more: string; aside?: React.ReactNode; children: React.ReactNode }) {
  const body = (
    <section className={aside ? "min-w-0" : "mx-auto max-w-7xl px-4 py-16"}>
      <div className="reveal mb-7 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        <Link href={href} className="-my-2 py-2 text-sm font-semibold text-brand hover:underline">{more}</Link>
      </div>
      {children}
    </section>
  );
  return aside ? <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 lg:grid-cols-[280px_1fr]">{aside}{body}</div> : body;
}

