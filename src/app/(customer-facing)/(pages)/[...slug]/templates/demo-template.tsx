import Image from "next/image";

type DemoContent = {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImage?: string;
  sections?: { heading?: string; body?: string; image?: string }[];
};

export function DemoTemplate({ content }: { content: Record<string, unknown> }) {
  const c = content as DemoContent;
  const sections = Array.isArray(c.sections) ? c.sections : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <section className="text-center">
        {c.heroTitle && <h1 className="text-4xl font-bold text-brand-dark">{c.heroTitle}</h1>}
        {c.heroSubtitle && <p className="mt-3 text-lg text-gray-600">{c.heroSubtitle}</p>}
        {c.heroImage && (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-xl bg-gray-100">
            <Image src={c.heroImage} alt={c.heroTitle ?? "hero"} fill className="object-cover" sizes="100vw" priority />
          </div>
        )}
      </section>

      <div className="mt-12 space-y-12">
        {sections.map((s, i) => (
          <section key={i} className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
            <div className={i % 2 === 1 ? "md:order-2" : ""}>
              {s.heading && <h2 className="text-2xl font-semibold">{s.heading}</h2>}
              {s.body && <p className="mt-2 whitespace-pre-line text-gray-600">{s.body}</p>}
            </div>
            {s.image && (
              <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-100">
                <Image src={s.image} alt={s.heading ?? "section"} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
