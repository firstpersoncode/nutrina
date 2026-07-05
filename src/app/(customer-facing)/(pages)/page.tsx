import Link from "next/link";
import Image from "next/image";
import { getResolvedContent } from "@/app/(customer-facing)/lib/catalog";
import { ProductCard } from "../components/product-card";
import { PromoCard } from "../components/promo-card";

export default async function LandingPage() {
  const content = await getResolvedContent();
  const hero = content.heroBanners[0];

  return (
    <div>
      {/* hero */}
      <section className="relative flex min-h-[360px] items-center justify-center overflow-hidden bg-brand-dark text-white">
        {hero?.image && (
          <Image src={hero.image} alt={hero.title ?? ""} fill className="object-cover opacity-40" priority sizes="100vw" />
        )}
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-4xl font-bold md:text-5xl">
            {hero?.title ?? "Eat well. Live well."}
          </h1>
          <p className="mt-4 text-lg text-white/90">
            Fresh, healthy meals crafted by nutritionists — delivered to your door.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/products" className="rounded-md bg-white px-6 py-3 font-medium text-brand-dark hover:bg-gray-100">
              Browse products
            </Link>
            <Link href="/promo" className="rounded-md border border-white px-6 py-3 font-medium text-white hover:bg-white/10">
              See promos
            </Link>
          </div>
        </div>
      </section>

      {/* about */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold">Our mission</h2>
        <p className="mt-4 text-gray-600">
          Nutrina makes healthy eating effortless. We design balanced meals,
          source quality ingredients, and deliver on a schedule that fits your
          life — so you can focus on feeling your best.
        </p>
      </section>

      {/* promos section */}
      {content.sectionPromos.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Deals & promos</h2>
            <Link href="/promo" className="text-sm text-brand-dark hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.sectionPromos.map((p) => (
              <PromoCard key={p.id} promo={p} />
            ))}
          </div>
        </section>
      )}

      {/* featured products */}
      {content.sectionProducts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Featured products</h2>
            <Link href="/products" className="text-sm text-brand-dark hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {content.sectionProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
