import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { getRefund } from "@/app/(operational-dashboard)/api/admin/refunds/services/server";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { idr, dateTime } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";
import { RefundActions } from "../components/refund-actions";

export const metadata = { title: "Refund detail" };

export default async function RefundDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/refunds/${id}`);
  const refund = await getRefund(id);
  if (!refund) notFound();

  const any = refund as unknown as {
    code: string | null;
    id: string;
    status: string;
    total: number;
    reason: string | null;
    bankName: string | null;
    bankAccount: string | null;
    bankAccountName: string | null;
    createdAt: Date;
    expiredAt: Date | null;
    refundAt: Date | null;
    finishedAt: Date | null;
    cancelledAt: Date | null;
    order?: {
      code: string | null;
      customer?: { name: string } | null;
      receipts?: { refundProofs: { id: string; objectKey: string | null; url: string | null; fileName: string | null }[] }[];
    } | null;
  };
  const proofs = (any.order?.receipts ?? []).flatMap((rc) => rc.refundProofs);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/refunds" className="text-sm text-brand-dark hover:underline">
          ← Refunds
        </Link>
        <h1 className="text-2xl font-semibold">Refund {any.code ?? any.id.slice(0, 8)}</h1>
        <StatusBadge status={any.status} />
        <div className="ml-auto">
          <RefundActions code={any.code ?? any.id} status={any.status} />
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="grid grid-cols-1 gap-2 p-4 text-sm md:grid-cols-2">
          <Row k="Refund" v={any.code ?? "—"} mono />
          <Row
            k="Order"
            v={
              any.order?.code ? (
                <Link href={`/admin/orders/${any.order.code}`} className="font-mono text-brand-dark hover:underline">
                  {any.order.code}
                </Link>
              ) : "—"
            }
          />
          <Row k="Customer" v={any.order?.customer?.name ?? "—"} />
          <Row k="Total" v={idr(any.total)} />
          <Row k="Reason" v={any.reason ?? "—"} />
          <Row k="Bank name" v={any.bankName ?? "—"} />
          <Row k="Account number" v={any.bankAccount ?? "—"} />
          <Row k="Beneficiary" v={any.bankAccountName ?? "—"} />
          <Row k="Requested" v={dateTime(any.createdAt)} />
          <Row k="Expires" v={dateTime(any.expiredAt)} />
          <Row k="Refunded" v={dateTime(any.refundAt)} />
          <Row k="Finished" v={dateTime(any.finishedAt)} />
          <Row k="Cancelled" v={dateTime(any.cancelledAt)} />
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase text-gray-400">Refund proof</div>
        {proofs.length === 0 ? (
          <span className="text-sm text-gray-400">None</span>
        ) : (
          <div className="flex flex-wrap gap-3">
            {proofs.map((pp) => {
              const src = fileUrl(pp.objectKey ?? pp.url);
              return (
                <a key={pp.id} href={src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded border bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={pp.fileName ?? "refund proof"} className="h-28 w-28 object-cover" />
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
