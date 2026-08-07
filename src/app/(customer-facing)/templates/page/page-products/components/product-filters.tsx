"use client";

import { useRouter } from "@/app/(customer-facing)/i18n/navigation";
import { useSearchParams } from "next/navigation";

export interface FilterChip {
  label: string;
  type: "label" | "promo";
  value: string;
}

export function ProductFilters({ chips }: { chips: FilterChip[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const activeLabels = new Set((params.get("labels") ?? "").split(",").filter(Boolean));
  const activePromo = params.get("promo") ?? "";

  function apply(next: URLSearchParams) {
    next.delete("page");
    router.push(`/products?${next.toString()}`);
  }

  function toggleLabel(value: string) {
    const next = new Set(activeLabels);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    const sp = new URLSearchParams(params.toString());
    if (next.size) sp.set("labels", Array.from(next).join(","));
    else sp.delete("labels");
    apply(sp);
  }

  function togglePromo(value: string) {
    const sp = new URLSearchParams(params.toString());
    if (activePromo === value) sp.delete("promo");
    else sp.set("promo", value);
    apply(sp);
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold">Filters</div>
      <div className="flex flex-wrap gap-2">
        {chips.length === 0 && <span className="text-sm text-gray-400">No filters</span>}
        {chips.map((c) => {
          const on = c.type === "label" ? activeLabels.has(c.value) : activePromo === c.value;
          return (
            <button
              key={`${c.type}:${c.value}`}
              onClick={() => (c.type === "label" ? toggleLabel(c.value) : togglePromo(c.value))}
              className={`rounded-full border px-3 py-1 text-sm ${
                on ? "border-brand bg-brand text-white" : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              {c.label}
              {c.type === "promo" && <span className="ml-1 text-xs opacity-70">promo</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
