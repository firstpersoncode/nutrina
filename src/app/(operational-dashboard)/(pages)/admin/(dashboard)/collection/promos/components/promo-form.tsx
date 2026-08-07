"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import {
  PROMO_TEMPLATE_NAMES,
  getPromoTemplate,
} from "@/app/(operational-dashboard)/templates/promo";
import { LocaleTabs } from "@/app/(operational-dashboard)/components/locale-tabs";
import { TranslatableContentFields } from "@/app/(operational-dashboard)/components/translatable-content-fields";
import { useSiteConfig } from "@/app/(operational-dashboard)/api/admin/site-config/(routes)/client";
import type { PromoInput } from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
import { FormIntegrationTrigger } from "@/app/(operational-dashboard)/components/form-integration-dialog";
import type { FormConfig } from "@/db/schema";

const emptyFormConfig: FormConfig = { visible: false, displayMode: "inline", fields: [] };

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function PromoForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: PromoRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: PromoInput) => void;
  onCancel: () => void;
}) {
  const { data: siteConfig } = useSiteConfig();
  const languages = siteConfig?.languages ?? ["en", "id"];
  const defaultLanguage = siteConfig?.defaultLanguage ?? "en";

  const [code, setCode] = useState(initial?.code ?? "");
  const [status, setStatus] = useState<PromoInput["status"]>(initial?.status ?? "draft");
  const [labels, setLabels] = useState((initial?.labels ?? []).join(", "));
  const [pictures, setPictures] = useState<string[]>(initial?.pictures ?? []);
  const [template, setTemplate] = useState(initial?.template ?? PROMO_TEMPLATE_NAMES[0] ?? "promo-detail");
  const [discountPercent, setDiscountPercent] = useState(String(initial?.discountPercent ?? ""));
  const [discountAmount, setDiscountAmount] = useState(String(initial?.discountAmount ?? ""));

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

  const num = (s: string) => (s.trim() === "" ? undefined : Number(s));
  const structure = getPromoTemplate(template);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          code,
          title: String(base.title ?? ""),
          template,
          status,
          labels: csv(labels),
          pictures,
          description: (base.description as string) ?? "",
          content: (base.content as Record<string, unknown>) ?? {},
          metaTitle: (base.metaTitle as string) ?? "",
          metaDescription: (base.metaDescription as string) ?? "",
          metaTags: (base.metaTags as string[]) ?? [],
          discountPercent: num(discountPercent),
          discountAmount: num(discountAmount),
          translations,
          formConfig,
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <F label="Code"><input className="input" value={code} onChange={(e) => setCode(e.target.value)} required /></F>
        <F label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as PromoInput["status"])}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="expired">expired</option>
            <option value="archived">archived</option>
          </select>
        </F>
        <F label="Labels (comma)"><input className="input" value={labels} onChange={(e) => setLabels(e.target.value)} /></F>
        <F label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {PROMO_TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </F>
      </div>

      <ImageUploader value={pictures} onChange={setPictures} folder="promos" />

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

      <p className="text-xs text-gray-500">
        Assign this promo to products from the Product manager. A promo is just a
        discount — set percent or a flat IDR amount.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <F label="Discount %"><input className="input" type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} /></F>
        <F label="Discount IDR"><input className="input" type="number" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} /></F>
      </div>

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
