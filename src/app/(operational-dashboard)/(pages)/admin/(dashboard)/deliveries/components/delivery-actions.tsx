"use client";

import { useRouter } from "next/navigation";
import {
  usePrepareDelivery,
  useCancelDelivery,
  useFinishDelivery,
} from "@/app/(operational-dashboard)/api/admin/deliveries/services/client";

// Shared delivery CTAs — used in the list row and the detail modal.
export function DeliveryActions({
  code,
  status,
  deliveredAt,
}: {
  code: string;
  status: string;
  deliveredAt: string | Date | null;
}) {
  const router = useRouter();
  const prepareMut = usePrepareDelivery();
  const cancelMut = useCancelDelivery();
  const finishMut = useFinishDelivery();
  const done = () => router.refresh();

  return (
    <div className="flex justify-end gap-3">
      {status === "pending" && (
        <button
          onClick={() => prepareMut.mutate(code, { onSuccess: done })}
          className="text-sm text-indigo-600 hover:underline"
        >
          Prepare
        </button>
      )}
      {deliveredAt && status !== "finished" && (
        <button
          onClick={() => finishMut.mutate(code, { onSuccess: done })}
          className="text-sm text-green-600 hover:underline"
        >
          Finish
        </button>
      )}
      {status !== "cancelled" && status !== "finished" && (
        <button
          onClick={() => {
            if (confirm("Cancel delivery?")) cancelMut.mutate(code, { onSuccess: done });
          }}
          className="text-sm text-red-600 hover:underline"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
