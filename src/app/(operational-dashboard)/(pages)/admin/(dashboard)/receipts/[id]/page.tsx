import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { getReceiptDetail } from "@/app/(operational-dashboard)/api/admin/receipts/services/server";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";

export const metadata = { title: "Receipt detail" };

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/receipts/${id}`);
  const receipt = await getReceiptDetail(id);
  if (!receipt) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/receipts" className="text-sm text-brand-dark hover:underline">
          ← Receipts
        </Link>
        <h1 className="text-2xl font-semibold">Receipt {receipt.code ?? receipt.id.slice(0, 8)}</h1>
        <StatusBadge status={receipt.status} />
      </div>

      <div className="rounded-lg border bg-white">
        <div className="grid grid-cols-1 gap-2 p-4 text-sm md:grid-cols-2">
          <Row k="Receipt" v={receipt.code ?? "—"} mono />
          <Row
            k="Order"
            v={
              receipt.order?.code ? (
                <Link target="_blank" href={`/admin/orders/${receipt.order.code}`} className="font-mono text-brand-dark hover:underline">
                  {receipt.order.code}
                </Link>
              ) : "—"
            }
          />
          <Row k="Customer" v={receipt.order?.customer?.name ?? "—"} />
          <Row k="Created" v={dateTime(receipt.createdAt)} />
          <Row k="Started" v={dateTime(receipt.startedAt)} />
          <Row k="Completed" v={dateTime(receipt.completedAt)} />
          <Row k="Cancelled" v={dateTime(receipt.cancelledAt)} />
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase text-gray-400">Refund proof</div>
        {receipt.refundProofs.length === 0 ? (
          <span className="text-sm text-gray-400">None</span>
        ) : (
          <div className="flex flex-wrap gap-3">
            {receipt.refundProofs.map((pp) => {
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
