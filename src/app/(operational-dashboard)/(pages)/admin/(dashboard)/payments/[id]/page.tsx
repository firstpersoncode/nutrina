import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { getPayment } from "@/app/(operational-dashboard)/api/admin/payments/services/server";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { idr, dateTime } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";
import { PaymentActions } from "../components/payment-actions";

export const metadata = { title: "Payment detail" };

export default async function PaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/payments/${id}`);
  const payment = await getPayment(id);
  if (!payment) notFound();

  const proofs = (payment.order?.fulfillments ?? []).flatMap((f) => f.paymentProofs);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/payments" className="text-sm text-brand-dark hover:underline">
          ← Payments
        </Link>
        <h1 className="text-2xl font-semibold">Invoice {payment.code ?? payment.id.slice(0, 8)}</h1>
        <StatusBadge status={payment.status} />
        <div className="ml-auto">
          <PaymentActions code={payment.code ?? payment.id} status={payment.status} />
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="grid grid-cols-1 gap-2 p-4 text-sm md:grid-cols-2">
          <Row k="Invoice" v={payment.code ?? "—"} mono />
          <Row
            k="Order"
            v={
              payment.order?.code ? (
                <Link target="_blank" href={`/admin/orders/${payment.order.code}`} className="font-mono text-brand-dark hover:underline">
                  {payment.order.code}
                </Link>
              ) : "—"
            }
          />
          <Row k="Customer" v={payment.order?.customer?.name ?? "—"} />
          <Row k="Method" v={payment.method ?? "—"} />
          <Row k="Total" v={idr(payment.total)} />
          <Row k="Created" v={dateTime(payment.createdAt)} />
          <Row k="Expires" v={dateTime(payment.expiredAt)} />
          <Row k="Paid" v={dateTime(payment.paidAt)} />
          <Row k="Finished" v={dateTime(payment.finishedAt)} />
          <Row k="Cancelled" v={dateTime(payment.cancelledAt)} />
          <Row k="Gateway ref" v={payment.gatewayRef ?? "—"} />
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase text-gray-400">Payment proof</div>
        {proofs.length === 0 ? (
          <span className="text-sm text-gray-400">None</span>
        ) : (
          <div className="flex flex-wrap gap-3">
            {proofs.map((pp) => {
              const src = fileUrl(pp.objectKey ?? pp.url);
              return (
                <a key={pp.id} href={src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded border bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={pp.fileName ?? "payment proof"} className="h-28 w-28 object-cover" />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-gray-500">{k}</span>
      <span className={mono ? "font-mono" : undefined}>{v}</span>
    </div>
  );
}
