"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { useMarkPaid } from "@/app/(operational-dashboard)/api/admin/payments/(routes)/[id]/paid/client";
import { useFinishPayment } from "@/app/(operational-dashboard)/api/admin/payments/(routes)/[id]/finish/client";
import { useCancelPayment } from "@/app/(operational-dashboard)/api/admin/payments/(routes)/[id]/cancel/client";
import {
  usePresignUpload,
  putToStorage,
} from "@/app/(operational-dashboard)/api/admin/integration/r2/uploads/(routes)/presign/client";

// Shared payment CTAs — used in the list row, the detail modal, and the page.
export function PaymentActions({ code, status }: { code: string; status: string }) {
  const router = useRouter();
  const finishMut = useFinishPayment();
  const cancelMut = useCancelPayment();
  const [paying, setPaying] = useState(false);
  const done = () => router.refresh();

  return (
    <div className="flex justify-end gap-3">
      {status === "pending" && (
        <button onClick={() => setPaying(true)} className="text-sm text-green-600 hover:underline">
          Mark paid
        </button>
      )}
      {status === "paid" && (
        <button
          onClick={() => finishMut.mutate(code, { onSuccess: done })}
          className="text-sm text-green-600 hover:underline"
        >
          Finish
        </button>
      )}
      {status !== "finished" && status !== "cancelled" && (
        <button
          onClick={() => {
            if (confirm("Cancel payment?")) cancelMut.mutate(code, { onSuccess: done });
          }}
          className="text-sm text-red-600 hover:underline"
        >
          Cancel
        </button>
      )}

      <Modal open={paying} onClose={() => setPaying(false)} title="Mark paid — upload payment proof" maxWidth="max-w-md">
        <MarkPaidPanel
          code={code}
          onClose={() => {
            setPaying(false);
            done();
          }}
        />
      </Modal>
    </div>
  );
}

function MarkPaidPanel({ code, onClose }: { code: string; onClose: () => void }) {
  const markPaid = useMarkPaid();
  const presignMut = usePresignUpload();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!file) { setError("Please choose the payment proof image."); return; }
    setPending(true);
    setError(null);
    try {
      const presign = await presignMut.mutateAsync({
        fileName: file.name,
        contentType: file.type,
        folder: "payment-proofs",
      });
      await putToStorage(presign.uploadUrl, file);
      await markPaid.mutateAsync({
        code,
        key: presign.key,
        fileName: file.name,
        contentType: file.type,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark paid");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={submit}
          disabled={pending || !file}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Confirm paid"}
        </button>
      </div>
    </div>
  );
}
