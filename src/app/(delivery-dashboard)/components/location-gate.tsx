"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isGeoGranted, getPositionAndPlace } from "@/app/(delivery-dashboard)/lib/geo";
import { useRecordLocation } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/location/client";

export function LocationGate() {
  const pathname = usePathname();
  const router = useRouter();
  const busy = useRef(false);
  const recordMut = useRecordLocation();

  useEffect(() => {
    if (pathname.startsWith("/courier/location")) return;

    let cancelled = false;

    async function check() {
      if (busy.current) return;
      busy.current = true;
      try {
        const granted = await isGeoGranted();
        if (cancelled) return;
        if (!granted) {
          router.replace(`/courier/location?redirect=${encodeURIComponent(pathname)}`);
          return;
        }
        const place = await getPositionAndPlace();
        if (!cancelled) await recordMut.mutateAsync(place);
      } catch {
        if (!cancelled) {
          router.replace(`/courier/location?redirect=${encodeURIComponent(pathname)}`);
        }
      } finally {
        busy.current = false;
      }
    }

    check();

    const onFocus = () => check();
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname, router, recordMut]);

  return null;
}
