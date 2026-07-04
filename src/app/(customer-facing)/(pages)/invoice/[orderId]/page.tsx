import { notFound } from "next/navigation";
import { getOrderByInvoiceCode, hasOpenRefundRequest } from "@/app/(customer-facing)/lib/orders";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { listActivePaymentMethods } from "@/app/(customer-facing)/lib/payment-methods";
import { env, fileUrl } from "@/app/(customer-facing)/lib/env";
import { adminWaLink, paymentProofMessage } from "../../../lib/whatsapp";
import { idr, shortDate } from "../../../lib/format";
import { PaymentPanel } from "./components/payment-panel";
import { RefundFlow } from "./components/refund-flow";

export const metadata = { title: "Invoice" };

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  // The [orderId] segment now carries the invoice (payment) code.
  const { orderId: invoiceCode } = await params;
  const customerId = await getCustomerId();
  if (!customerId) notFound();
  const order = await getOrderByInvoiceCode(invoiceCode);
  if (!order || order.customerId !== customerId) notFound();

  const payment =
    order.payments.find((p) => p.code === invoiceCode) ?? order.payments[0];
  const methods = await listActivePaymentMethods();

  const activeRefund = order.refunds.find((r) =>
    ["requested", "refunded", "finished"].includes(r.status),
  );
  const isPaid = payment?.status === "paid" || payment?.status === "finished";
  // OTP still pending: an open (non-rejected) request but no active refund yet.
  // A cancelled refund also rejects its request, so re-requesting is allowed.
  const openRequest = isPaid && !activeRefund && (await hasOpenRefundRequest(order.id));
  const canRefund = isPaid && !activeRefund && !openRequest;

  const proofWaLink =
    payment?.code
      ? adminWaLink(env.adminWhatsapp(), paymentProofMessage(payment.code, payment.total))
      : undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Invoice</h1>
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
            {order.items.map((it) => (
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

      {/* Bank-transfer payment flow (pending only) */}
      {payment && payment.status === "pending" && (
        <div className="mt-6">
          <PaymentPanel
            orderId={order.id}
            total={payment.total}
            expiresAt={payment.expiredAt ? new Date(payment.expiredAt).toISOString() : null}
            selectedMethod={payment.method ?? null}
            methods={methods.map((m) => ({
              id: m.id,
              bankName: m.bankName,
              accountName: m.accountName,
              accountNumber: m.accountNumber,
              note: m.note,
            }))}
            proofWaLink={proofWaLink}
          />
        </div>
      )}

      {isPaid && (
        <div className="mt-6 space-y-3 rounded-lg border bg-green-50 p-4 text-sm text-green-800">
          <div>Payment {payment?.status}. Thank you!</div>
          {order.fulfillments.flatMap((f) => f.paymentProofs).length > 0 && (
            <div className="space-y-2">
              <div className="font-medium">Payment proof</div>
              <div className="flex flex-wrap gap-3">
                {order.fulfillments.flatMap((f) => f.paymentProofs).map((pp) => {
                  const src = fileUrl(pp.objectKey ?? pp.url);
                  return (
                    <a
                      key={pp.id}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overflow-hidden rounded border bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={pp.fileName ?? "payment proof"} className="h-24 w-24 object-cover" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Refund */}
      <div className="mt-6">
        {activeRefund ? (
          <div className="space-y-3 rounded-lg border bg-white p-4 text-sm">
            <div>
              Refund status: <span className="font-medium capitalize">{activeRefund.status}</span>
            </div>
            {(() => {
              const proofs = order.receipts.flatMap((rc) => rc.refundProofs);
              if (proofs.length === 0) return null;
              return (
                <div className="space-y-2">
                  <div className="font-medium">Refund proof</div>
                  <div className="flex flex-wrap gap-3">
                    {proofs.map((pp) => {
                      const src = fileUrl(pp.objectKey ?? pp.url);
                      return (
                        <a key={pp.id} href={src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded border bg-white">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={pp.fileName ?? "refund proof"} className="h-24 w-24 object-cover" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        ) : openRequest ? (
          <RefundFlow orderId={order.id} pendingRequest />
        ) : canRefund ? (
          <RefundFlow orderId={order.id} />
        ) : null}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{k}</span>
      <span>{v}</span>
    </div>
  );
}
