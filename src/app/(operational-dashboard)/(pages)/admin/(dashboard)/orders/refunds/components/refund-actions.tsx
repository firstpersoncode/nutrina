"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { useRefundRefunded } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/[id]/refunded/client";
import { useFinishRefund } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/[id]/finish/client";
import { useCancelRefund } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/[id]/cancel/client";
import {
  usePresignUpload,
  putToStorage,
} from "@/app/(operational-dashboard)/api/admin/integration/r2/uploads/(routes)/presign/client";

// Shared refund CTAs — used in the list row and the detail modal.
export function RefundActions({ code, status }: { code: string; status: string }) {
  const router = useRouter();
  const finishMut = useFinishRefund();
  const cancelMut = useCancelRefund();
  const [refunding, setRefunding] = useState(false);
  const done = () => router.refresh();

  return (
    <div className="flex justify-end gap-3">
      {status === "requested" && (
        <>
          <button onClick={() => setRefunding(true)} className="text-sm text-green-600 hover:underline">
            Refund
          </button>
          <button
            onClick={() => {
              if (confirm("Cancel refund?")) cancelMut.mutate(code, { onSuccess: done });
            }}
            className="text-sm text-red-600 hover:underline"
          >
            Cancel
          </button>
        </>
      )}
      {status === "refunded" && (
        <button
          onClick={() => finishMut.mutate(code, { onSuccess: done })}
          className="text-sm text-green-600 hover:underline"
        >
          Finish
        </button>
      )}

      <Modal open={refunding} onClose={() => setRefunding(false)} title="Refund — upload refund proof" maxWidth="max-w-md">
        <MarkRefundedPanel
          code={code}
          onClose={() => {
            setRefunding(false);
            done();
          }}
        />
      </Modal>
    </div>
  );
}

function MarkRefundedPanel({ code, onClose }: { code: string; onClose: () => void }) {
  const refundMut = useRefundRefunded();
  const presignMut = usePresignUpload();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!file) { setError("Please choose the refund proof image."); return; }
    setPending(true);
    setError(null);
    try {
      const presign = await presignMut.mutateAsync({
        fileName: file.name,
        contentType: file.type,
        folder: "refund-proofs",
      });
      await putToStorage(presign.uploadUrl, file);
      await refundMut.mutateAsync({
        code,
        key: presign.key,
        fileName: file.name,
        contentType: file.type,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refund");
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
          {pending ? "Uploading…" : "Confirm refund"}
        </button>
      </div>
    </div>
  );
}
