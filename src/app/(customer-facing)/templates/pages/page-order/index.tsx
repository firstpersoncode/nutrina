"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useQueryOrderVerify } from "@/app/(customer-facing)/api/services/client.orders";
import { applyDiscount } from "@/app/(customer-facing)/lib/order-pricing";
import { idr } from "@/app/(customer-facing)/lib/format";
import { OrderForm } from "./components/order-form";

type OrderContent = {
  title: string;
  tagline: string;
  ctaLabel: string;
};

function PageOrderTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const c = content as OrderContent;
  const sp = useSearchParams();
  const orderCode = sp.get("order");
  const token = sp.get("token");

  // Hooks must run unconditionally — call before any early return.
  const { data, isLoading } = useQueryOrderVerify(orderCode);

  // Token-based auth: redirect to the Route Handler that sets the cookie,
  // preserving the order param in the `next` URL.
  useEffect(() => {
    if (token && orderCode) {
      const next = `/order?order=${encodeURIComponent(orderCode)}`;
      window.location.href = `/api/customer/server/v1/auth/token?token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`;
    }
  }, [token, orderCode]);

  if (token) return null; // waiting for redirect

  if (!orderCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-600">No order specified.</p>
        <Link href="/products" className="mt-4 inline-block text-brand-dark hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-center text-gray-500">Loading…</div>;
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-600">Invalid or expired order link.</p>
        <Link href="/products" className="mt-4 inline-block text-brand-dark hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  const { product, autoPromo, customer } = data;

  if (!customer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Almost there</h1>
        <p className="mt-2 text-gray-600">Save your delivery info before ordering.</p>
        <Link
          href={`/customer?redirect=${encodeURIComponent(`/order?order=${orderCode}`)}`}
          className="mt-4 inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Enter my info
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">{c.title}</h1>
      {c.tagline && <p className="mt-2 text-gray-600">{c.tagline}</p>}

      <div className="mt-6 space-y-2 rounded-lg border bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium">{product.title}</span>
          <span className={autoPromo ? "text-gray-400 line-through" : undefined}>
            {idr(product.price)}
          </span>
        </div>
        {autoPromo && (
          <>
            <div className="flex items-center justify-between text-sm text-brand-dark">
              <span>
                Promo <span className="font-mono">{autoPromo.code}</span>
                {autoPromo.discountPercent
                  ? ` (−${autoPromo.discountPercent}%)`
                  : autoPromo.discountAmount
                    ? ` (−${idr(autoPromo.discountAmount)})`
                    : ""}
              </span>
              <span>−{idr(product.price - applyDiscount(product.price, autoPromo))}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-2 font-semibold">
              <span>Total per delivery</span>
              <span className="text-brand-dark">
                {idr(applyDiscount(product.price, autoPromo))}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="mt-6">
        <OrderForm productId={product.id} ctaLabel={c.ctaLabel} />
      </div>
    </div>
  );
}

export default PageOrderTemplate;
