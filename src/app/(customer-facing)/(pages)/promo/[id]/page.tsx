import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getPublicPromo } from "@/app/(customer-facing)/lib/catalog";
import { shortDate } from "../../../lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = await getPublicPromo(id);
  if (!p) return { title: "Promo" };
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.description || undefined,
  };
}

export default async function PromoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const promo = await getPublicPromo(id);
  if (!promo) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {promo.pictures[0] && (
        <div className="relative mb-6 h-64 overflow-hidden rounded-xl bg-gray-100">
          <Image src={promo.pictures[0]} alt={promo.title} fill className="object-cover" sizes="100vw" priority />
        </div>
      )}

      <div className="flex items-center gap-3">
        <span className="rounded bg-brand px-2 py-1 font-mono text-sm text-white">{promo.code}</span>
        <h1 className="text-3xl font-semibold">{promo.title}</h1>
      </div>

      <div className="mt-2 text-sm text-gray-500">
        {promo.startsAt && <>Valid {shortDate(promo.startsAt)} </>}
        {promo.endsAt && <>– {shortDate(promo.endsAt)}</>}
      </div>

      {promo.description && <p className="mt-4 text-gray-600">{promo.description}</p>}

      {promo.content && (
        <article
          className="prose mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: promo.content }}
        />
      )}

      <div className="mt-8">
        <Link
          href={`/products?promo=${encodeURIComponent(promo.code)}`}
          className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Apply promo — see eligible products
        </Link>
      </div>
    </div>
  );
}
