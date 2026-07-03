import Image from "next/image";
import {
  listActivePromos,
  getActivePromoLabels,
  getResolvedContent,
} from "@/app/(customer-facing)/lib/catalog";
import { PromoCard } from "../../components/promo-card";
import { PromoTabs } from "./components/promo-tabs";
import { Pager } from "../../components/pager";

export const metadata = { title: "Promo" };

export default async function PromoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const [result, labels, content] = await Promise.all([
    listActivePromos({ page, pageSize: 9, label: sp.label }),
    getActivePromoLabels(),
    getResolvedContent(),
  ]);

  // Hero = dashboard-configured featured promo (stable across pages/filters).
  const featured = content.featuredPromos[0] ?? result.data[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {featured?.pictures[0] && (
        <div className="relative mb-8 h-56 overflow-hidden rounded-xl bg-gray-100">
          <Image src={featured.pictures[0]} alt={featured.title} fill className="object-cover" sizes="100vw" priority />
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-6">
            <div className="text-white">
              <div className="font-mono text-sm">{featured.code}</div>
              <div className="text-2xl font-semibold">{featured.title}</div>
            </div>
          </div>
        </div>
      )}

      <h1 className="mb-4 text-3xl font-semibold">Promos</h1>
      <div className="mb-6">
        <PromoTabs labels={labels} />
      </div>

      {result.data.length === 0 ? (
        <p className="text-gray-500">No promos found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.data.map((p) => (
            <PromoCard key={p.id} promo={p} />
          ))}
        </div>
      )}
      <Pager basePath="/promo" searchParams={sp} page={result.page} totalPages={result.totalPages} />
    </div>
  );
}
