import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getPublicPromo, productsForPromo } from "@/app/(customer-facing)/lib/catalog";
import { idr } from "../../../lib/format";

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

  // CTA target: single eligible product → its detail; else the filtered list.
  const eligible = await productsForPromo(promo.id);
  const single = eligible.length === 1 ? eligible[0] : null;
  const ctaHref = single
    ? `/products/${single.code ?? single.id}`
    : `/products?promo=${encodeURIComponent(promo.code)}`;
  const ctaLabel = single
    ? `See ${single.title}`
    : eligible.length === 0
      ? "See products"
      : "See eligible products";

  const discountText = promo.discountPercent
    ? `${promo.discountPercent}% off`
    : promo.discountAmount
      ? `${idr(promo.discountAmount)} off`
      : null;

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

      {discountText && (
        <div className="mt-3 inline-block rounded-md bg-brand/10 px-3 py-1 text-lg font-semibold text-brand-dark">
          {discountText}
        </div>
      )}

      {promo.description && <p className="mt-4 text-gray-600">{promo.description}</p>}

      {promo.content && (
        <article
          className="prose mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: promo.content }}
        />
      )}

      <div className="mt-8">
        <Link
          href={ctaHref}
          className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}
