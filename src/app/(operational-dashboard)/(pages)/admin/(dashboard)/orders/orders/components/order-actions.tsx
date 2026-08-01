"use client";

import { useRouter } from "next/navigation";
import { useCancelOrder } from "@/app/(operational-dashboard)/api/admin/orders/(routes)/[id]/cancel/client";

// Shared order CTAs — used in the list row, the detail modal, and the page.
export function OrderActions({ code, status }: { code: string; status: string }) {
  const router = useRouter();
  const cancelMut = useCancelOrder();

  if (status === "cancelled") return null;

  return (
    <button
      onClick={() => {
        if (confirm("Cancel this order?")) {
          cancelMut.mutate(code, { onSuccess: () => router.refresh() });
        }
      }}
      disabled={cancelMut.isPending}
      className="text-sm text-red-600 hover:underline disabled:opacity-60"
    >
      Cancel
    </button>
  );
}
