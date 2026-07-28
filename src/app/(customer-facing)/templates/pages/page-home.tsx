import { Link } from "@/app/(customer-facing)/i18n/navigation";
import Image from "next/image";
import { ProductCard, type ProductCardData } from "@/app/(customer-facing)/components/product-card";
import { PromoCard, type PromoCardData } from "@/app/(customer-facing)/components/promo-card";

type Ref<T> = { codes?: string[]; items?: T[] } | undefined;

type HomeContent = {
  hero?: {
    title?: string;
    subtitle?: string;
    image?: string;
    primaryCta?: string;
    secondaryCta?: string;
  };
  mission?: { title?: string; text?: string };
  promosTitle?: string;
  featuredPromos?: Ref<PromoCardData>;
  productsTitle?: string;
  featuredProducts?: Ref<ProductCardData>;
};

// Fallback rendered when no published "home" CMS page exists yet.
export const DEFAULT_HOME_CONTENT: Record<string, unknown> = {
  hero: {
    title: "Eat well. Live well.",
    subtitle: "Fresh, healthy meals crafted by nutritionists — delivered to your door.",
    primaryCta: "Browse products",
    secondaryCta: "See promos",
  },
  mission: {
    title: "Our mission",
    text: "Healthy eating, made effortless — balanced meals on your schedule.",
  },
  promosTitle: "Deals & promos",
  productsTitle: "Featured products",
};

export default function PageHomeTemplate({ content }: { content: Record<string, unknown> }) {
  const c = content as HomeContent;
  const promos = c.featuredPromos?.items ?? [];
  const prods = c.featuredProducts?.items ?? [];

  return (
    <div>
      {/* hero */}
      <section className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-brand-dark text-white">
        {c.hero?.image && (
          <Image src={c.hero.image} alt={c.hero.title ?? ""} fill className="object-cover opacity-40" priority sizes="100vw" />
        )}
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-16 text-center">
          {c.hero?.title && (
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{c.hero.title}</h1>
          )}
          {c.hero?.subtitle && (
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">{c.hero.subtitle}</p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {c.hero?.primaryCta && (
              <Link href="/products" className="rounded-full bg-white px-7 py-3 font-medium text-brand-dark transition hover:bg-gray-100">
                {c.hero.primaryCta}
              </Link>
            )}
            {c.hero?.secondaryCta && (
              <Link href="/promo" className="rounded-full border border-white/70 px-7 py-3 font-medium text-white transition hover:bg-white/10">
                {c.hero.secondaryCta}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* mission — one short strip, no walls of text */}
      {(c.mission?.title || c.mission?.text) && (
        <section className="mx-auto max-w-2xl px-4 py-16 text-center">
          {c.mission.title && <h2 className="text-2xl font-semibold">{c.mission.title}</h2>}
          {c.mission.text && <p className="mt-3 text-gray-600">{c.mission.text}</p>}
        </section>
      )}

      {/* featured promos */}
      {promos.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">{c.promosTitle ?? "Promos"}</h2>
            <Link href="/promo" className="text-sm text-brand-dark hover:underline">View all →</Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {promos.map((p) => (
              <PromoCard key={p.id} promo={p} />
            ))}
          </div>
        </section>
      )}

      {/* featured products */}
      {prods.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">{c.productsTitle ?? "Products"}</h2>
            <Link href="/products" className="text-sm text-brand-dark hover:underline">View all →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {prods.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
