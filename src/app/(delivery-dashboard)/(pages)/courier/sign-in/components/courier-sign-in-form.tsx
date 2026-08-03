"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRequestCourierOtp } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/request/client";
import { useVerifyCourierOtp } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/verify/client";
import { safeInternalPath } from "@/app/(delivery-dashboard)/lib/safe-redirect";

export function CourierSignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const requestOtp = useRequestCourierOtp();
  const verifyOtp = useVerifyCourierOtp();

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<"phone" | "otp">("phone");
  const [error, setError] = useState<string | null>(null);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await requestOtp.mutateAsync(phone);
      setPhase("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    }
  }

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await verifyOtp.mutateAsync({ phone, code });
      router.replace(safeInternalPath(params.get("redirect"), "/courier/delivery"));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    }
  }

  if (phase === "phone") {
    return (
      <form onSubmit={sendOtp} className="space-y-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium">WhatsApp phone number</span>
          <input
            className="input"
            placeholder="+62…"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          disabled={requestOtp.isPending}
          className="w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {requestOtp.isPending ? "Sending…" : "Send OTP"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submitOtp} className="space-y-4">
      <p className="text-sm text-gray-500">
        Request received. An admin will send a code to {phone} on WhatsApp
        shortly — enter it below once you receive it.
      </p>
      <input
        className="input"
        placeholder="OTP code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        disabled={verifyOtp.isPending}
        className="w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {verifyOtp.isPending ? "Verifying…" : "Verify & sign in"}
      </button>
      <button
        type="button"
        onClick={() => setPhase("phone")}
        className="w-full text-sm text-gray-500 hover:underline"
      >
        Use a different number
      </button>
    </form>
  );
}
