"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getPositionAndPlace } from "@/app/(delivery-dashboard)/lib/geo";
import { useRecordLocation } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/location/client";
import { safeInternalPath } from "@/app/(delivery-dashboard)/lib/safe-redirect";

export function LocationActivation() {
  const router = useRouter();
  const sp = useSearchParams();
  const [status, setStatus] = useState<"working" | "error">("working");
  const [msg, setMsg] = useState("");
  const recordMut = useRecordLocation();

  const redirect = safeInternalPath(sp.get("redirect"), "/courier/delivery");
  const target = redirect.startsWith("/courier/location") ? "/courier/delivery" : redirect;

  const activate = useCallback(async () => {
    setStatus("working");
    setMsg("");
    try {
      const place = await getPositionAndPlace();
      await recordMut.mutateAsync(place);
      router.replace(target);
    } catch (e) {
      setStatus("error");
      setMsg(
        e instanceof Error
          ? e.message
          : "Location permission is required to use the dashboard.",
      );
    }
  }, [router, target, recordMut]);

  // Prompt on load, and retry whenever the tab/window regains focus (e.g. after
  // the courier enables location in browser settings).
  useEffect(() => {
    activate();
    const onFocus = () => activate();
    const onVisible = () => {
      if (document.visibilityState === "visible") activate();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [activate]);

  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <h1 className="text-2xl font-semibold">Enable location</h1>
      <p className="mt-2 text-sm text-gray-600">
        This dashboard needs your device GPS location. Allow location access in
        the browser prompt to continue.
      </p>

      {status === "working" && (
        <p className="mt-6 text-sm text-gray-500">Waiting for location…</p>
      )}
      {status === "error" && (
        <p className="mt-6 text-sm text-red-600">{msg}</p>
      )}

      <button
        onClick={activate}
        disabled={status === "working"}
        className="mt-6 rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {status === "working" ? "Requesting…" : "Enable location"}
      </button>
    </div>
  );
}
