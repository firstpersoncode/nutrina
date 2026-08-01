"use client";

import { useState } from "react";
import { TEMPLATE_NAMES, getTemplate } from "@/app/(operational-dashboard)/templates/page-templates";
import { LocaleTabs } from "@/app/(operational-dashboard)/components/locale-tabs";
import { TranslatableContentFields } from "@/app/(operational-dashboard)/components/translatable-content-fields";
import { useSiteConfig } from "@/app/(operational-dashboard)/api/admin/site-config/(routes)/client";
import type { PageInput } from "@/app/(operational-dashboard)/api/admin/pages/(routes)/client";
import type { PageRow } from "@/app/(operational-dashboard)/api/admin/pages/(routes)/client";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
import { FormIntegrationTrigger } from "@/app/(operational-dashboard)/components/form-integration-dialog";
import type { FormConfig } from "@/db/schema";

const emptyFormConfig: FormConfig = { visible: false, displayMode: "inline", fields: [] };

// Keeps "/" so admins can create nested paths (e.g. about/team). Lenient while
// typing (keeps a trailing "/"); trailing separators are trimmed on submit.
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, "-")
    .replace(/\/{2,}/g, "/")
    .replace(/-{2,}/g, "-")
    .replace(/^[-/]+/, "");
const cleanSlug = (s: string) => s.replace(/[-/]+$/, "");

export function PageForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: PageRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: PageInput) => void;
  onCancel: () => void;
}) {
  const { data: siteConfig } = useSiteConfig();
  const languages = siteConfig?.languages ?? ["en", "id"];
  const defaultLanguage = siteConfig?.defaultLanguage ?? "en";

  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [template, setTemplate] = useState(initial?.template ?? TEMPLATE_NAMES[0] ?? "");
  const [status, setStatus] = useState<PageInput["status"]>(initial?.status ?? "draft");
  const [isPrivate, setIsPrivate] = useState(initial?.isPrivate ?? false);

  const [base, setBase] = useState<Record<string, unknown>>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    metaTitle: initial?.metaTitle ?? "",
    metaDescription: initial?.metaDescription ?? "",
    metaTags: initial?.metaTags ?? [],
    content: (initial?.content as Record<string, unknown>) ?? {},
  });
  const [translations, setTranslations] = useState<ContentTranslations>(
    (initial?.translations as ContentTranslations) ?? {},
  );
  const [formConfig, setFormConfig] = useState<FormConfig>(
    (initial?.formConfig as FormConfig) ?? emptyFormConfig,
  );

  const structure = getTemplate(template);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const title = String(base.title ?? "");
        onSubmit({
          title,
          slug: cleanSlug(slug || slugify(title)),
          template,
          status,
          isPrivate,
          content: (base.content as Record<string, unknown>) ?? {},
          description: (base.description as string) ?? "",
          metaTitle: (base.metaTitle as string) ?? "",
          metaDescription: (base.metaDescription as string) ?? "",
          metaTags: (base.metaTags as string[]) ?? [],
          translations,
          formConfig,
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <F label="Slug (URL path, e.g. about/team)">
          <input className="input" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
        </F>
        <F label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </F>
        <F label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as PageInput["status"])}>
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </F>
        <F label="Private">
          <select className="input" value={String(isPrivate)} onChange={(e) => setIsPrivate(e.target.value === "true")}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </F>
      </div>

      <LocaleTabs
        locales={languages}
        defaultLanguage={defaultLanguage}
        base={base}
        translations={translations}
        onChange={({ base, translations }) => {
          setBase(base);
          setTranslations(translations);
          // auto-slug from the default-language title on create
          if (!initial && !slug && base.title) setSlug(slugify(String(base.title)));
        }}
        renderFields={(value, setValue) => (
          <TranslatableContentFields
            value={value}
            setValue={setValue}
            templateFields={structure?.fields}
            templateName={template}
          />
        )}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
        <FormIntegrationTrigger value={formConfig} onChange={setFormConfig} />
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        :global(.input:focus) {
          border-color: #16a34a;
        }
      `}</style>
    </form>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
