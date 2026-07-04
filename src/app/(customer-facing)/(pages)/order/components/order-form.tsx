"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/app/(customer-facing)/api/api-client";

const DURATIONS = [
  { value: "week", label: "1 week" },
  { value: "2weeks", label: "2 weeks" },
  { value: "month", label: "1 month" },
  { value: "months", label: "N months" },
  { value: "year", label: "1 year" },
] as const;

export function OrderForm({
  productId,
  autoPromoCode,
  promoOptions,
}: {
  productId: string;
  autoPromoCode?: string;
  promoOptions: { code: string; title: string }[];
}) {
  const router = useRouter();
  const [durationKind, setDurationKind] = useState<string>("week");
  const [durationN, setDurationN] = useState("3");
  const [startsAt, setStartsAt] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("08:00");
  const [promoCode, setPromoCode] = useState(autoPromoCode ?? "");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const { data } = await apiClient.post<{ invoiceCode: string }>("/api/orders", {
        productIds: [productId],
        durationKind,
        durationN: durationKind === "months" ? Number(durationN) : undefined,
        startsAt: new Date(startsAt).toISOString(),
        deliveryTime,
        promoCode: promoCode || undefined,
        notes: note ? { [productId]: note } : undefined,
      });
      router.push(`/invoice/${data.invoiceCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border bg-white p-6">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Plan duration</span>
        <select className="input" value={durationKind} onChange={(e) => setDurationKind(e.target.value)}>
          {DURATIONS.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </label>

      {durationKind === "months" && (
        <label className="block space-y-1">
          <span className="text-sm font-medium">Number of months</span>
          <input className="input" type="number" min={1} value={durationN} onChange={(e) => setDurationN(e.target.value)} />
        </label>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Start date</span>
          <input className="input" type="date" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Delivery time</span>
          <input className="input" type="time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} required />
        </label>
      </div>

      {promoOptions.length > 0 && (
        <label className="block space-y-1">
          <span className="text-sm font-medium">Promo</span>
          <select className="input" value={promoCode} onChange={(e) => setPromoCode(e.target.value)}>
            <option value="">No promo</option>
            {promoOptions.map((p) => (
              <option key={p.code} value={p.code}>{p.code} — {p.title}</option>
            ))}
          </select>
        </label>
      )}

      <label className="block space-y-1">
        <span className="text-sm font-medium">Note (optional)</span>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. no nuts" />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button disabled={pending} className="w-full rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? "Placing order…" : "Submit order"}
      </button>
    </form>
  );
}
