"use client";

import { useState } from "react";
import { apiClient } from "@/app/(customer-facing)/api/api-client";

export function PayButton({ orderId }: { orderId: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setPending(true);
    setError(null);
    try {
      const { data } = await apiClient.post<{ redirectUrl: string }>(
        "/api/payments",
        { orderId },
      );
      window.location.href = data.redirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed to start");
      setPending(false);
    }
  }

  return (
    <div>
      <button
        onClick={pay}
        disabled={pending}
        className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Redirecting…" : "Pay now"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
