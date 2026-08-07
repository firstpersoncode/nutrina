import { ContactForm } from "./components/contact-form";
import type { FormConfig } from "@/db/schema";

type ContactContent = {
  title?: string;
  tagline?: string;
  waLink?: string;
  waLabel?: string;
  email?: string;
  address?: string;
  hours?: string;
};

export default function PageContactTemplate({
  content,
  formConfig,
  slug,
}: {
  content: Record<string, unknown>;
  formConfig?: FormConfig;
  slug?: string;
}) {
  const c = content as ContactContent;
  const facts = [
    c.email && { label: "Email", value: c.email, href: `mailto:${c.email}` },
    c.address && { label: "Address", value: c.address },
    c.hours && { label: "Hours", value: c.hours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      {c.title && <h1 className="text-4xl font-bold tracking-tight">{c.title}</h1>}
      {c.tagline && <p className="mt-3 text-gray-600">{c.tagline}</p>}

      {c.waLink && (
        <a
          href={c.waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3 font-medium text-white transition hover:bg-brand-dark"
        >
          {c.waLabel ?? "Chat on WhatsApp"}
        </a>
      )}

      {facts.length > 0 && (
        <dl className="mt-12 space-y-3 rounded-2xl border bg-white p-6 text-left">
          {facts.map((f) => (
            <div key={f.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-gray-500">{f.label}</dt>
              <dd className="text-sm font-medium">
                {f.href ? (
                  <a href={f.href} className="text-brand-dark hover:underline">{f.value}</a>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {slug && <ContactForm formConfig={formConfig} slug={slug} />}
    </div>
  );
}
