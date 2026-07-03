"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import { useGenerateOrderLink } from "@/app/(operational-dashboard)/api/admin/orders/services/client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/services/server";
import type { CustomerRow } from "@/app/(operational-dashboard)/api/admin/customers/services/server";

export function OrderLinkGenerator() {
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [custSearch, setCustSearch] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const gen = useGenerateOrderLink();

  const products = useQuery({
    queryKey: ["admin", "orderlink", "products"],
    enabled: open,
    queryFn: async (): Promise<Paginated<ProductRow>> => {
      const { data } = await apiClient.get("/api/admin/products?pageSize=100&status=active");
      return data;
    },
  });

  const customers = useQuery({
    queryKey: ["admin", "orderlink", "customers", custSearch],
    enabled: open,
    queryFn: async (): Promise<Paginated<CustomerRow>> => {
      const { data } = await apiClient.get(
        `/api/admin/customers?pageSize=20${custSearch ? `&q=${encodeURIComponent(custSearch)}` : ""}`,
      );
      return data;
    },
  });

  async function generate() {
    setUrl(null);
    const res = await gen.mutateAsync({ productId, customerId });
    setUrl(res.url);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Generate order link
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-brand bg-brand/5 p-4">
      <div className="flex items-center justify-between">
        <span className="font-medium">Generate order link</span>
        <button onClick={() => setOpen(false)} className="text-sm text-gray-500 hover:underline">Close</button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-medium">Product</span>
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Select product…</option>
            {products.data?.data.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium">Customer</span>
          <input
            className="input mb-1"
            placeholder="Search customer name/email/phone…"
            value={custSearch}
            onChange={(e) => setCustSearch(e.target.value)}
          />
          <select className="input" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer…</option>
            {customers.data?.data.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
            ))}
          </select>
        </label>
      </div>

      <button
        onClick={generate}
        disabled={!productId || !customerId || gen.isPending}
        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {gen.isPending ? "Generating…" : "Generate link"}
      </button>
      {gen.isError && <p className="text-sm text-red-600">{gen.error.message}</p>}

      {url && (
        <div className="space-y-2 rounded border bg-white p-3 text-sm">
          <div className="break-all font-mono text-xs">{url}</div>
          <button
            onClick={() => navigator.clipboard?.writeText(url)}
            className="rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark"
          >
            Copy link
          </button>
          <p className="text-xs text-gray-500">Send this to the customer in WhatsApp — it opens their order form for the selected product.</p>
        </div>
      )}
    </div>
  );
}
