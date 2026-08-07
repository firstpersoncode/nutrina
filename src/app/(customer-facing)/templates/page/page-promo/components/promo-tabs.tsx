"use client";

import { useRouter } from "@/app/(customer-facing)/i18n/navigation";
import { useSearchParams } from "next/navigation";

export function PromoTabs({ labels }: { labels: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const active = params.get("label") ?? "";

  function select(label: string) {
    const sp = new URLSearchParams(params.toString());
    if (label) sp.set("label", label);
    else sp.delete("label");
    sp.delete("page");
    router.push(`/promo?${sp.toString()}`);
  }

  const tab = (label: string, text: string) => (
    <button
      key={label || "all"}
      onClick={() => select(label)}
      className={`border-b-2 px-4 py-2 text-sm font-medium ${
        active === label
          ? "border-brand text-brand-dark"
          : "border-transparent text-gray-500 hover:text-gray-700"
      }`}
    >
      {text}
    </button>
  );

  return (
    <div className="flex flex-wrap gap-1 border-b">
      {tab("", "All")}
      {labels.map((l) => tab(l, l))}
    </div>
  );
}
