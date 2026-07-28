import { Link } from "@/app/(customer-facing)/i18n/navigation";

type AboutContent = {
  title?: string;
  tagline?: string;
  story?: string;
  values?: { title?: string; text?: string }[];
  ctaLabel?: string;
};

export default function PageAboutTemplate({ content }: { content: Record<string, unknown> }) {
  const c = content as AboutContent;
  const values = Array.isArray(c.values) ? c.values : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      {/* hero — short and airy */}
      <header className="mx-auto max-w-2xl text-center">
        {c.title && <h1 className="text-4xl font-bold tracking-tight">{c.title}</h1>}
        {c.tagline && <p className="mt-3 text-lg text-brand-dark">{c.tagline}</p>}
        {c.story && <p className="mt-5 text-gray-600">{c.story}</p>}
      </header>

      {/* values — scannable cards, one line each */}
      {values.length > 0 && (
        <section className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v, i) => (
            <div key={i} className="rounded-2xl border bg-white p-6 transition hover:shadow-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 font-semibold text-brand-dark">
                {i + 1}
              </div>
              {v.title && <h3 className="mt-3 font-semibold">{v.title}</h3>}
              {v.text && <p className="mt-1 text-sm text-gray-600">{v.text}</p>}
            </div>
          ))}
        </section>
      )}

      {c.ctaLabel && (
        <div className="mt-14 text-center">
          <Link href="/products" className="rounded-full bg-brand px-8 py-3 font-medium text-white transition hover:bg-brand-dark">
            {c.ctaLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
