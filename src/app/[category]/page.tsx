import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Listing, ListingFallback, PageHead, Sidebar } from "@/components/catalog";
import { JsonLd } from "@/components/json-ld";
import { categories, getCategory } from "@/lib/catalog";
import { breadcrumbLd, pageMeta } from "@/lib/site";

export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const c = getCategory((await params).category);
  return c ? pageMeta(c.name, c.intro, `/${c.slug}`) : {};
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/[category]">) {
  const c = getCategory((await params).category);
  if (!c) notFound(); // đường dẫn cũ đã được src/proxy.ts chuyển hướng trước khi tới đây

  return (
    <>
      <PageHead title={c.name} crumbs={[{ label: c.name }]}>
        <p className="mt-5 max-w-2xl leading-relaxed text-white/70">{c.intro}</p>
      </PageHead>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[280px_1fr]">
        <JsonLd data={breadcrumbLd([{ name: c.name, path: `/${c.slug}` }])} />
        <Sidebar active={c.slug} />
        <div className="min-w-0">
          {c.subs.length > 0 && (
            <nav aria-label="Danh mục con" className="mb-8">
              <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-3">
                {c.subs.map((s) => (
                  <li key={s.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
                    <Link href={`/${c.slug}/${s.slug}`} className="group relative flex h-full items-center gap-4 overflow-hidden rounded-lg border border-line bg-white p-4 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_10px_24px_-14px_rgb(22_33_43/0.45)]">
                      <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-ink first-letter:uppercase group-hover:text-brand">{s.name.replace("Phòng thực hành ", "")}</span>
                      <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 text-steel transition-transform group-hover:translate-x-1 group-hover:text-brand" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <Suspense fallback={<ListingFallback />}>
            <Listing basePath={`/${c.slug}`} category={c.slug} searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
