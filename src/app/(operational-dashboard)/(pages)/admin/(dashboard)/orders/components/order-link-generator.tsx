"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { useGenerateOrderLink } from "@/app/(operational-dashboard)/api/services/client.orders";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { idr } from "@/app/(operational-dashboard)/lib/format";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import type { ProductRow } from "@/app/(operational-dashboard)/api/services/client.products";
import type { CustomerRow } from "@/app/(operational-dashboard)/api/services/client.customers";

export function OrderLinkGenerator() {
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [custSearch, setCustSearch] = useState("");
  const [url, setUrl] = useState<string | null>(null);

  // Product is entered by code, verified, then selected.
  const [productCode, setProductCode] = useState("");
  const [lookupCode, setLookupCode] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductRow | null>(null);

  const gen = useGenerateOrderLink();

  const lookup = useQuery({
    queryKey: ["admin", "orderlink", "product", lookupCode],
    enabled: !!lookupCode,
    retry: false,
    queryFn: async (): Promise<ProductRow> => {
      const { data } = await apiClient.get<ProductRow>(
        `/api/admin/client/v1/products/${encodeURIComponent(lookupCode!)}`,
      );
      return data;
    },
  });

  const customers = useQuery({
    queryKey: ["admin", "orderlink", "customers", custSearch],
    enabled: open,
    queryFn: async (): Promise<Paginated<CustomerRow>> => {
      const { data } = await apiClient.get(
        `/api/admin/client/v1/customers?pageSize=20${custSearch ? `&q=${encodeURIComponent(custSearch)}` : ""}`,
      );
      return data;
    },
  });

  async function generate() {
    if (!product) return;
    setUrl(null);
    const res = await gen.mutateAsync({ productId: product.id, customerId });
    setUrl(res.url);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Generate order link
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Generate order link">
      <div className="space-y-3">

      {/* Product by code */}
      <div className="space-y-2">
        <span className="text-sm font-medium">Product</span>
        {product ? (
          <div className="flex items-center justify-between rounded border bg-white p-2 text-sm">
            <span>
              <span className="font-mono text-xs text-gray-500">{product.code}</span> · {product.title} · {idr(product.price)}
            </span>
            <button
              onClick={() => { setProduct(null); setLookupCode(null); setProductCode(""); }}
              className="text-brand-dark hover:underline"
            >
              Change
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="Enter product code (e.g. PD_XXXXXXXXXX)"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value.trim())}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setLookupCode(productCode); } }}
              />
              <button
                type="button"
                onClick={() => setLookupCode(productCode)}
                disabled={!productCode}
                className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
              >
                {lookup.isFetching ? "…" : "Find"}
              </button>
            </div>
            {lookupCode && lookup.isError && (
              <p className="text-sm text-red-600">No product found for that code.</p>
            )}
            {lookup.data && (
              <div className="flex items-center justify-between rounded border bg-white p-2 text-sm">
                <span>
                  {lookup.data.title} · {idr(lookup.data.price)}
                  <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs">{lookup.data.status}</span>
                </span>
                <button onClick={() => setProduct(lookup.data)} className="rounded-md bg-brand px-3 py-1 text-xs font-medium text-white hover:bg-brand-dark">
                  Select
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Customer */}
      <label className="block space-y-1">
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

      <button
        onClick={generate}
        disabled={!product || !customerId || gen.isPending}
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
      </Modal>
    </>
  );
}
