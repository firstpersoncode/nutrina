"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryInvoice, type InvoiceData } from "@/app/(customer-facing)/api/services/client.orders";
import { idr, shortDate } from "@/app/(customer-facing)/lib/format";
import { PaymentPanel } from "./components/payment-panel";
import { RefundFlow } from "./components/refund-flow";

type InvoiceContent = {
  featuredTitle?: string;
};

const Row = function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{k}</span>
      <span>{v}</span>
    </div>
  );
};

function InvoiceView({ data, content }: { data: InvoiceData; content: InvoiceContent }) {
  const order = data.order as Record<string, any>;
  const payment = data.payment as Record<string, any>;
  const c = content;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">{c.featuredTitle}</h1>
      <div className="mt-1 font-mono text-sm text-gray-500">
        {payment?.code ?? "—"} · Order {order.code ?? order.id.slice(0, 8)}
      </div>

      <div className="mt-6 rounded-lg border bg-white">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="font-medium">Payment status</span>
          <span className="capitalize">{payment?.status ?? "—"}</span>
        </div>
        <div className="space-y-2 p-4 text-sm">
          <Row k="Invoice" v={payment?.code ?? "—"} />
          <Row k="Plan" v={`${shortDate(order.startsAt)} – ${shortDate(order.endsAt)}`} />
          <Row k="Delivery time" v={order.deliveryTime ?? "—"} />
          <div className="border-t pt-2">
            {order.items.map((it: any) => (
              <div key={it.id} className="flex justify-between">
                <span>{it.product?.title}</span>
                <span>{idr(it.product?.price ?? 0)}</span>
              </div>
            ))}
          </div>
          <Row k="Fees" v={idr(order.fees)} />
          {order.promo && <Row k="Promo" v={order.promo.code} />}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span>{idr(order.total)}</span>
          </div>
        </div>
      </div>

      {payment && payment.status === "pending" && (
        <div className="mt-6">
          <PaymentPanel
            orderId={order.id}
            total={payment.total}
            expiresAt={payment.expiredAt ? new Date(payment.expiredAt).toISOString() : null}
            selectedMethod={payment.method ?? null}
            methods={data.methods as any}
            proofWaLink={data.proofWaLink}
          />
        </div>
      )}

      {data.isPaid && (
        <div className="mt-6 space-y-3 rounded-lg border bg-green-50 p-4 text-sm text-green-800">
          <div>Payment {payment?.status}. Thank you!</div>
          {data.fulfillments.flatMap((f) => f.paymentProofs).length > 0 && (
            <div className="space-y-2">
              <div className="font-medium">Payment proof</div>
              <div className="flex flex-wrap gap-3">
                {data.fulfillments.flatMap((f) => f.paymentProofs).map((pp) => (
                  <a key={pp.id} href={pp.src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded border bg-white">
                    <img src={pp.src} alt={pp.fileName ?? "payment proof"} className="h-24 w-24 object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        {data.activeRefund ? (
          <div className="space-y-3 rounded-lg border bg-white p-4 text-sm">
            <div>
              Refund status:{" "}
              <span className="font-medium capitalize">{data.activeRefund.status}</span>
            </div>
            {(() => {
              const proofs = data.receipts.flatMap((rc) => rc.refundProofs);
              if (proofs.length === 0) return null;
              return (
                <div className="space-y-2">
                  <div className="font-medium">Refund proof</div>
                  <div className="flex flex-wrap gap-3">
                    {proofs.map((pp) => (
                      <a key={pp.id} href={pp.src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded border bg-white">
                        <img src={pp.src} alt={pp.fileName ?? "refund proof"} className="h-24 w-24 object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        ) : data.openRequest ? (
          <RefundFlow orderId={order.id} pendingRequest />
        ) : data.canRefund ? (
          <RefundFlow orderId={order.id} />
        ) : null}
      </div>
    </div>
  );
}

function PageInvoiceTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const c = content as InvoiceContent;
  const sp = useSearchParams();
  const code = sp.get("code");

  // Hooks must run unconditionally — call before any early return.
  const { data, isLoading, isError } = useQueryInvoice(code);

  if (!code) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-600">No invoice specified.</p>
        <Link href="/products" className="mt-4 inline-block text-brand-dark hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-center text-gray-500">Loading…</div>;
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-600">Invoice not found.</p>
        <Link href="/products" className="mt-4 inline-block text-brand-dark hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  return <InvoiceView data={data} content={c} />;
}

export default PageInvoiceTemplate;
