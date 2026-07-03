import { notFound } from "next/navigation";
import { getOrderDetail } from "@/app/(customer-facing)/lib/orders";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { idr, shortDate } from "../../../lib/format";
import { PayButton } from "./components/pay-button";
import { RefundFlow } from "./components/refund-flow";

export const metadata = { title: "Invoice" };

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const customerId = await getCustomerId();
  if (!customerId) notFound();
  const order = await getOrderDetail(orderId);

  // Only the owning customer may view their invoice.
  if (!order || order.customerId !== customerId) notFound();

  const payment = order.payments[0];
  const activeRefund = order.refunds.find((r) =>
    ["requested", "refunded", "finished"].includes(r.status),
  );
  const canRefund = Boolean(payment?.finishedAt) && !activeRefund;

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
          <Row k="Payment method" v={payment?.method ?? "—"} />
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

      {/* Payment */}
      {payment && payment.status === "pending" && (
        <div className="mt-6 rounded-lg border bg-white p-4">
          <p className="mb-3 text-sm text-gray-600">
            Complete your payment securely via our payment gateway.
          </p>
          <PayButton orderId={order.id} />
        </div>
      )}
      {payment && payment.status !== "pending" && (
        <div className="mt-6 rounded-lg border bg-green-50 p-4 text-sm text-green-800">
          Payment {payment.status}. Thank you!
        </div>
      )}

      {/* Refund */}
      <div className="mt-6">
        {activeRefund ? (
          <div className="rounded-lg border bg-white p-4 text-sm">
            Refund status: <span className="font-medium capitalize">{activeRefund.status}</span>
          </div>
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
