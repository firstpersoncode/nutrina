"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/app/(customer-facing)/api/api-client";

type Phase = "idle" | "otp";

export function RefundFlow({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function request() {
    setPending(true);
    setError(null);
    try {
      await apiClient.post("/api/refunds/request", { orderId });
      setPhase("otp");
      setMessage(
        "Request received. An admin will send an OTP to your WhatsApp shortly — enter it below once you receive it.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setPending(false);
    }
  }

  async function verify() {
    setPending(true);
    setError(null);
    try {
      await apiClient.post("/api/refunds/verify", { orderId, code });
      setMessage("Refund requested. Our team will process it shortly.");
      setPhase("idle");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="mb-2 text-sm font-medium">Need a refund?</div>
      {phase === "idle" ? (
        <button
          onClick={request}
          disabled={pending}
          className="rounded-md border border-brand px-4 py-2 text-sm font-medium text-brand-dark hover:bg-brand/5 disabled:opacity-60"
        >
          {pending ? "Sending OTP…" : "Request refund"}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <input
            className="input max-w-[10rem]"
            placeholder="OTP code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button
            onClick={verify}
            disabled={pending || code.length < 4}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {pending ? "Verifying…" : "Submit OTP"}
          </button>
        </div>
      )}
      {message && <p className="mt-2 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
