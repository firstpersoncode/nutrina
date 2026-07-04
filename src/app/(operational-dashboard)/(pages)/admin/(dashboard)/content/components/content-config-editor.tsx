"use client";

import { useState } from "react";
import {
  useSiteConfig,
  useUpdateSiteConfig,
} from "@/app/(operational-dashboard)/api/admin/content/services/client";
import type { SiteConfigRow } from "@/app/(operational-dashboard)/lib/site-config";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function ContentConfigEditor({ initial }: { initial: SiteConfigRow }) {
  const { data } = useSiteConfig(initial);
  const config = data ?? initial;
  const updateMut = useUpdateSiteConfig();

  const [featuredProducts, setFeaturedProducts] = useState(config.featuredProducts.join(", "));
  const [featuredPromos, setFeaturedPromos] = useState(config.featuredPromos.join(", "));
  const [sectionProducts, setSectionProducts] = useState(config.sectionProducts.join(", "));
  const [sectionPromos, setSectionPromos] = useState(config.sectionPromos.join(", "));
  const [featuredBlogs, setFeaturedBlogs] = useState(config.featuredBlogs.join(", "));
  const [heroJson, setHeroJson] = useState(JSON.stringify(config.heroBanners, null, 2));
  const [filtersJson, setFiltersJson] = useState(
    JSON.stringify(config.productFilters, null, 2),
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  async function save() {
    let heroBanners: SiteConfigRow["heroBanners"];
    let productFilters: SiteConfigRow["productFilters"];
    try {
      heroBanners = JSON.parse(heroJson);
      productFilters = JSON.parse(filtersJson);
      setJsonError(null);
    } catch {
      setJsonError("Hero banners and product filters must be valid JSON");
      return;
    }
    await updateMut.mutateAsync({
      featuredProducts: csv(featuredProducts),
      featuredPromos: csv(featuredPromos),
      sectionProducts: csv(sectionProducts),
      sectionPromos: csv(sectionPromos),
      featuredBlogs: csv(featuredBlogs),
      heroBanners,
      productFilters,
    });
  }

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Featured products (dropdown) — product codes (PD_…)">
          <input className="input" value={featuredProducts} onChange={(e) => setFeaturedProducts(e.target.value)} placeholder="PD_XXXXXXXXXX, PD_…" />
        </Field>
        <Field label="Featured promos (dropdown) — promo codes">
          <input className="input" value={featuredPromos} onChange={(e) => setFeaturedPromos(e.target.value)} placeholder="SUMMER10, …" />
        </Field>
        <Field label="Product section — product codes (PD_…)">
          <input className="input" value={sectionProducts} onChange={(e) => setSectionProducts(e.target.value)} placeholder="PD_XXXXXXXXXX, …" />
        </Field>
        <Field label="Product section — promo codes">
          <input className="input" value={sectionPromos} onChange={(e) => setSectionPromos(e.target.value)} placeholder="SUMMER10, …" />
        </Field>
        <Field label="Featured blogs — blog codes (BL_…)">
          <input className="input" value={featuredBlogs} onChange={(e) => setFeaturedBlogs(e.target.value)} placeholder="BL_XXXXXXXXXX, …" />
        </Field>
      </div>

      <Field label='Hero banners (JSON: [{"image","title","href"}])'>
        <textarea className="input font-mono text-xs" rows={6} value={heroJson} onChange={(e) => setHeroJson(e.target.value)} />
      </Field>

      <Field label='Product filter chips (JSON: [{"label","type":"label|promo","value"}])'>
        <textarea className="input font-mono text-xs" rows={5} value={filtersJson} onChange={(e) => setFiltersJson(e.target.value)} />
      </Field>
      {jsonError && <p className="text-sm text-red-600">{jsonError}</p>}

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={updateMut.isPending}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {updateMut.isPending ? "Saving…" : "Save configuration"}
        </button>
        {updateMut.isSuccess && <span className="text-sm text-green-600">Saved</span>}
        {updateMut.isError && <span className="text-sm text-red-600">{updateMut.error.message}</span>}
      </div>
    </div>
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
