"use client";

import { useState } from "react";
import { useOtpRequestStore } from "@/app/(operational-dashboard)/stores/otp-requests/context";
import {
  useOtpRequests,
  useApproveOtpRequest,
  useRejectOtpRequest,
  type ApproveResult,
} from "@/app/(operational-dashboard)/api/admin/otp-requests/services/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { OtpRequestRow } from "@/app/(operational-dashboard)/api/admin/otp-requests/services/server";

const PURPOSE_LABEL: Record<string, string> = {
  courier_signin: "Courier sign-in",
  refund_request: "Refund",
};

export function OtpRequestManager() {
  const store = useOtpRequestStore();
  const query = useOtpRequests(store.params);
  const approveMut = useApproveOtpRequest();
  const rejectMut = useRejectOtpRequest();

  const [approved, setApproved] = useState<ApproveResult | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<OtpRequestRow>[] = [
    { key: "label", header: "Request", render: (r) => r.label ?? "—" },
    { key: "phone", header: "Phone" },
    { key: "purpose", header: "Purpose", render: (r) => PURPOSE_LABEL[r.purpose] ?? r.purpose },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", header: "Requested", render: (r) => dateTime(r.createdAt) },
  ];

  async function approve(id: string) {
    const res = await approveMut.mutateAsync(id);
    setApproved(res);
    // Open WhatsApp prefilled so the admin can send the message manually.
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

      {approved && (
        <div className="space-y-2 rounded-lg border border-brand bg-brand/5 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium">Code generated for {approved.phone}</span>
            <button onClick={() => setApproved(null)} className="text-gray-500 hover:underline">Dismiss</button>
          </div>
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
