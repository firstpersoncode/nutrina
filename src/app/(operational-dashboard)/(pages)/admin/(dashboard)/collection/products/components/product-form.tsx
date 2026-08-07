"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import { LocaleTabs } from "@/app/(operational-dashboard)/components/locale-tabs";
import { TranslatableContentFields } from "@/app/(operational-dashboard)/components/translatable-content-fields";
import { useSiteConfig } from "@/app/(operational-dashboard)/api/admin/site-config/(routes)/client";
import {
  PRODUCT_TEMPLATE_NAMES,
  getProductTemplate,
} from "@/app/(operational-dashboard)/templates/product";
import { usePromos } from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";
import type { ProductInput } from "@/app/(operational-dashboard)/api/admin/products/(routes)/client";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/(routes)/client";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
import { FormIntegrationTrigger } from "@/app/(operational-dashboard)/components/form-integration-dialog";
import type { FormConfig } from "@/db/schema";

const emptyFormConfig: FormConfig = { visible: false, displayMode: "inline", fields: [] };

const csv = (s: string) =>
  s.split(",").map((x) => x.trim()).filter(Boolean);

export function ProductForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: ProductRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: ProductInput) => void;
  onCancel: () => void;
}) {
  const { data: siteConfig } = useSiteConfig();
  const languages = siteConfig?.languages ?? ["en", "id"];
  const defaultLanguage = siteConfig?.defaultLanguage ?? "en";

  const [sku, setSku] = useState(initial?.sku ?? "");
  const [status, setStatus] = useState<ProductInput["status"]>(initial?.status ?? "draft");
  const [price, setPrice] = useState(String(initial?.price ?? 0));
  const [labels, setLabels] = useState((initial?.labels ?? []).join(", "));
  const [pictures, setPictures] = useState<string[]>(initial?.pictures ?? []);
  const [template, setTemplate] = useState(initial?.template ?? PRODUCT_TEMPLATE_NAMES[0] ?? "product-detail");
  const [promoId, setPromoId] = useState(initial?.promoId ?? "");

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

  const structure = getProductTemplate(template);
  const promosQuery = usePromos({ page: 1, pageSize: 100 });
  const promoOptions = promosQuery.data?.data ?? [];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          title: String(base.title ?? ""),
          sku: sku || undefined,
          template,
          status,
          price: Number(price) || 0,
          labels: csv(labels),
          pictures,
          description: (base.description as string) ?? "",
          content: (base.content as Record<string, unknown>) ?? {},
          metaTitle: (base.metaTitle as string) ?? "",
          metaDescription: (base.metaDescription as string) ?? "",
          metaTags: (base.metaTags as string[]) ?? [],
          promoId: promoId || null,
          translations,
          formConfig,
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="SKU">
          <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. NUT-GDB-01" />
        </Field>
        <Field label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ProductInput["status"])}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="archived">archived</option>
          </select>
        </Field>
        <Field label="Price (IDR)">
          <input className="input" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
        </Field>
        <Field label="Labels (comma separated)">
          <input className="input" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="vegan, detox" />
        </Field>
        <Field label="Promo">
          <select className="input" value={promoId} onChange={(e) => setPromoId(e.target.value)}>
            <option value="">— No promo —</option>
            {promoOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {PRODUCT_TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>

      <ImageUploader value={pictures} onChange={setPictures} folder="products" />

      <LocaleTabs
        locales={languages}
        defaultLanguage={defaultLanguage}
        base={base}
        translations={translations}
        onChange={({ base, translations }) => {
          setBase(base);
          setTranslations(translations);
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
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">
          Cancel
        </button>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
