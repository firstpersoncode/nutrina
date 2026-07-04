import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  getPublicProduct,
  activePromoOf,
  relatedProducts,
} from "@/app/(customer-facing)/lib/catalog";
import { applyDiscount } from "@/app/(customer-facing)/lib/order-pricing";
import { env } from "@/app/(customer-facing)/lib/env";
import { ProductCard } from "../../../components/product-card";
import { idr } from "../../../lib/format";
import { adminWaLink, orderInquiryMessage } from "../../../lib/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = await getPublicProduct(id);
  if (!p) return { title: "Product" };
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.description || undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: code } = await params;
  const product = await getPublicProduct(code);
  if (!product) notFound();

  const related = await relatedProducts(product.relatedProducts);
  const promo = activePromoOf(product);
  const discounted = promo ? applyDiscount(product.price, promo) : product.price;

  const productUrl = `${env.appUrl()}/products/${product.code ?? product.id}`;
  const waHref = adminWaLink(
    env.adminWhatsapp(),
    orderInquiryMessage(product, productUrl),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
          {product.pictures[0] ? (
            <Image src={product.pictures[0]} alt={product.title} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-300">No image</div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-semibold">{product.title}</h1>
          <div className="mt-1 space-x-2 text-xs text-gray-400">
            {product.code && <span>Code: {product.code}</span>}
            {product.sku && <span>SKU: {product.sku}</span>}
          </div>
          {promo ? (
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl text-brand-dark">{idr(discounted)}</span>
              <span className="text-lg text-gray-400 line-through">{idr(product.price)}</span>
            </div>
          ) : (
            <div className="mt-2 text-2xl text-brand-dark">{idr(product.price)}</div>
          )}

          {product.labels.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {product.labels.map((l) => (
                <span key={l} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{l}</span>
              ))}
            </div>
          )}

          {product.description && <p className="mt-4 text-gray-600">{product.description}</p>}

          {promo && (
            <div className="mt-6 rounded-lg border bg-brand/5 p-4 text-sm">
              <div className="mb-1 font-semibold">Promo applied</div>
              <Link href={`/promo/${promo.id}`} className="text-brand-dark hover:underline">
                <span className="font-mono">{promo.code}</span> — {promo.title}
                {promo.discountPercent
                  ? ` (−${promo.discountPercent}%)`
                  : promo.discountAmount
                    ? ` (−${idr(promo.discountAmount)})`
                    : ""}
              </Link>
            </div>
          )}

          <div className="mt-6">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
              >
                Order via WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {product.content && (
        <article
          className="prose mt-10 max-w-none"
          dangerouslySetInnerHTML={{ __html: product.content }}
        />
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">Related products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
