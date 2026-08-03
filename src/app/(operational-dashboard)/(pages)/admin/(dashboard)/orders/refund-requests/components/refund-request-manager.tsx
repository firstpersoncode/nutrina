"use client";

import { useState } from "react";
import Link from "next/link";
import { useRefundRequestStore } from "@/app/(operational-dashboard)/stores/refund-requests/context";
import { useRefundRequests } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/requests/client";
import {
  useApproveRefundRequest,
  type ApproveResult,
} from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/requests/[id]/approve/client";
import { useRejectRefundRequest } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/requests/[id]/reject/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { RefundRequestRow } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/requests/client";

export function RefundRequestManager() {
  const store = useRefundRequestStore();
  const query = useRefundRequests(store.params);
  const approveMut = useApproveRefundRequest();
  const rejectMut = useRejectRefundRequest();

  const [approved, setApproved] = useState<ApproveResult | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<RefundRequestRow>[] = [
    { key: "label", header: "Request", render: (r) => r.label ?? "—" },
    { key: "phone", header: "Phone" },
    {
      key: "orderId",
      header: "Order",
      render: (r) => (
        <Link target="_blank" href={`/admin/orders/orders/${r.orderCode ?? r.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
          {r.orderCode ?? r.orderId.slice(0, 8)}
        </Link>
      ),
    },
    { key: "reason", header: "Reason", className: "max-w-xs truncate", render: (r) => r.reason ?? "—" },
    {
      key: "bankAccount",
      header: "Bank",
      className: "max-w-xs truncate",
      render: (r) =>
        r.bankAccount
          ? [r.bankName, r.bankAccount, r.bankAccountName].filter(Boolean).join(" · ")
          : "—",
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", header: "Requested", render: (r) => dateTime(r.createdAt) },
  ];

  async function approve(id: string) {
    const res = await approveMut.mutateAsync(id);
    setApproved(res);
    window.open(res.waLink, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Modal
        open={!!approved}
        onClose={() => setApproved(null)}
        title={approved ? `Code generated for ${approved.phone}` : "OTP code"}
        maxWidth="max-w-md"
      >
        {approved && (
          <div className="space-y-2 text-sm">
            <div>
              Code: <span className="font-mono text-lg font-semibold">{approved.code}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={approved.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-brand px-3 py-1.5 font-medium text-white hover:bg-brand-dark"
              >
                Open WhatsApp
              </a>
              <button
                onClick={() => navigator.clipboard?.writeText(approved.message)}
                className="rounded-md border px-3 py-1.5 hover:bg-gray-50"
              >
                Copy message
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Opens WhatsApp prefilled with the code — press send there to deliver it.
            </p>
          </div>
        )}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(r) => r.id}
        onPage={store.setPage}
        emptyMessage="No requests."
        actions={(r) =>
          r.status === "pending" ? (
            <div className="flex justify-end gap-3">
              <button
                onClick={() => approve(r.id)}
                disabled={approveMut.isPending}
                className="text-sm text-green-600 hover:underline disabled:opacity-60"
              >
                Approve & send
              </button>
              <button
                onClick={() => rejectMut.mutate(r.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Reject
              </button>
            </div>
          ) : null
        }
      />
      {approveMut.isError && <p className="text-sm text-red-600">{approveMut.error.message}</p>}
    </div>
  );
}
