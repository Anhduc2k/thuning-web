import Image from "next/image";
import Link from "next/link";
import { ProductGrid, Sidebar } from "@/components/catalog";
import { BannerSlider } from "@/components/banner-slider";
import { Icon } from "@/components/icons";
import { categories } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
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

const steps = [
  { icon: "chat", title: "Khảo sát và tư vấn", text: "Kỹ sư xem dây chuyền, tải trọng, mặt bằng thực tế rồi đề xuất cấu hình." },
  { icon: "gear", title: "Thiết kế", text: "Bản vẽ cơ khí và sơ đồ điện được gửi duyệt trước khi chế tạo." },
  { icon: "robot", title: "Chế tạo tại xưởng", text: "Gia công, lắp ráp, lập trình và chạy thử ngay tại xưởng." },
  { icon: "truck", title: "Lắp đặt, bàn giao", text: "Đóng kiện, vận chuyển, lắp đặt toàn quốc và hướng dẫn vận hành." },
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

  return (
    <>
      <BannerSlider banners={banners} />
      <JsonLd data={websiteLd} />
      <section className="border-b border-line bg-white">
        <ul className="mx-auto grid max-w-7xl gap-px overflow-hidden bg-line px-0 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <li key={p.title} className="group flex gap-4 bg-white px-4 py-8 transition-colors duration-300 hover:bg-panel lg:px-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-brand group-hover:text-white">
                <Icon name={p.icon} className="size-6" />
              </span>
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

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-signal">Giải pháp robot</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{vocational.name}</h2>
              <p className="mt-4 leading-relaxed text-white/70">{vocational.intro}</p>
            </div>
            <Link href={`/${vocational.slug}`} className="group inline-flex h-12 items-center gap-2 rounded-md bg-brand px-6 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-dark active:translate-y-0">
              Xem tất cả giải pháp<Icon name="chevron" className="size-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {/* Bento: ô đầu lớn (2x2), các ô còn lại nhỏ; tiêu đề nằm trên ảnh. */}
          <ul className="grid auto-rows-[220px] grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[240px] lg:grid-cols-4">
            {vocational.subs.map((s, i) => {
              const items = getProducts().filter((p) => p.sub === s.slug);
              const image = items.find((p) => p.images?.length)?.images?.[0];
              const big = i === 0;
              return (
                <li key={s.slug} className={big ? "col-span-2 row-span-2" : ""}>
                  <Link href={`/${vocational.slug}/${s.slug}`} className="group relative flex h-full flex-col justify-end overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5 hover:ring-signal">
                    {image ? (
                      <Image src={image} alt="" fill sizes={big ? "(min-width:1024px) 640px, 100vw" : "(min-width:1024px) 320px, 50vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    ) : (
                      <div className="bg-drafting absolute inset-0 grid place-items-center">
                        <Icon name={s.icon || "robot"} className="size-14 stroke-[1.2] text-drafting" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                    <div className="relative flex items-end justify-between gap-3 p-4 md:p-5">
                      <div>
                        <h3 className={`font-semibold leading-snug first-letter:uppercase ${big ? "text-xl md:text-2xl" : "text-base"}`}>{s.name}</h3>
                        <p className="mt-1 text-sm text-white/70">{items.length} thiết bị</p>
                      </div>
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-brand">
                        <Icon name="chevron" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-panel">
        <div className="mx-auto max-w-7xl px-4 py-14 md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">Quy trình làm việc</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Từ bản vẽ đến dây chuyền chạy thật</h2>
          </div>
          {/* 4 bước nối bằng nét đứt kiểu đường kích thước bản vẽ: ngang trên desktop, dọc trên mobile; chỉ nối giữa các vòng tròn. */}
          <ol className="mt-10 grid gap-10 lg:grid-cols-4 lg:gap-8">
            {steps.map((st, i) => (
              <li key={st.title} className="group relative flex gap-5 lg:block">
                {i < steps.length - 1 && (
                  <span aria-hidden className="absolute left-7 top-[4.25rem] -bottom-[1.75rem] border-l-2 border-dashed border-brand/40 lg:bottom-auto lg:left-[4.25rem] lg:-right-[1.25rem] lg:top-7 lg:border-l-0 lg:border-t-2" />
                )}
                <span className={`relative grid size-14 shrink-0 place-items-center rounded-full border-2 border-brand transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-brand group-hover:text-white ${i === 0 ? "bg-brand text-white" : "bg-white text-brand"}`}>
                  <Icon name={st.icon} className="size-6 stroke-2" />
                </span>
                <div className="lg:mt-6">
                  <p aria-hidden className="text-4xl font-bold leading-none tracking-tight text-brand">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 text-lg font-semibold"><span className="sr-only">Bước {i + 1}: </span>{st.title}</h3>
                  <p className="mt-2 leading-relaxed text-steel">{st.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section title="Tin tức và hướng dẫn" href="/tin-tuc" more="Xem tất cả bài viết">
        {/* Bài mới nhất nổi bật bên trái, 2 bài sau xếp ngang bên phải. */}
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          {getPosts().slice(0, 3).map((p, i) => (
            <article key={p.slug} className={i === 0 ? "lg:row-span-2" : ""}>
              <Link href={`/tin-tuc/${p.slug}`} className={`group grid gap-5 ${i === 0 ? "" : "sm:grid-cols-[200px_1fr]"}`}>
                {p.image && (
                  <div className={`relative overflow-hidden rounded-lg bg-panel ${i === 0 ? "aspect-video" : "aspect-[4/3]"}`}>
                    <Image src={p.image} alt="" fill sizes={i === 0 ? "(min-width:1024px) 700px, 100vw" : "200px"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </div>
                )}
                <div>
                  <p className="text-sm text-steel"><time dateTime={p.date}>{formatDate(p.date)}</time> · <span className="font-medium text-brand">{p.topic}</span></p>
                  <h3 className={`mt-2 font-semibold leading-snug transition-colors group-hover:text-brand ${i === 0 ? "text-2xl" : "text-lg"}`}>{p.title}</h3>
                  <p className={`mt-2 leading-relaxed text-steel ${i === 0 ? "line-clamp-3" : "line-clamp-2"}`}>{p.excerpt}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="relative isolate overflow-hidden rounded-xl bg-ink p-8 text-white md:p-14">
          <Image src="/uploads/banner/banner-1.jpg" alt="" fill sizes="1280px" className="-z-10 object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-4xl">Xem thiết bị chạy thực tế</h2>
              <p className="mt-3 max-w-xl text-white/75">Video vận hành máy và mô hình thực hành được cập nhật trên kênh YouTube của xưởng.</p>
            </div>
            <a href={site.youtube} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center rounded-md bg-white px-6 font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-signal active:translate-y-0">
              Mở kênh YouTube
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

// `aside`: cột trái (danh mục sản phẩm) như trang danh mục; trên mobile xuống dưới danh sách.
function Section({ title, href, more, aside, children }: { title: string; href: string; more: string; aside?: React.ReactNode; children: React.ReactNode }) {
  const body = (
    <section className={aside ? "min-w-0" : "mx-auto max-w-7xl px-4 py-16"}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        <Link href={href} className="-my-2 py-2 text-sm font-semibold text-brand hover:underline">{more}</Link>
      </div>
      {children}
    </section>
  );
  return aside ? <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 lg:grid-cols-[280px_1fr]">{aside}{body}</div> : body;
}

