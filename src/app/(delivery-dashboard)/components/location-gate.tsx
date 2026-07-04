"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  isGeoGranted,
  getPositionAndPlace,
  saveCourierLocation,
} from "@/app/(delivery-dashboard)/lib/geo";

/**
 * Runs on every courier dashboard page and re-runs whenever the tab/window
 * regains focus. Requires geolocation permission:
 * - not granted → redirect to the location activation screen (which prompts),
 *   and keep sending there until permission is granted.
 * - granted → capture the current location and save it (every open + refocus).
 * The activation screen itself is exempt (it handles the prompt).
 */
export function LocationGate() {
  const pathname = usePathname();
  const router = useRouter();
  const busy = useRef(false);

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
        if (!cancelled) await saveCourierLocation(place);
      } catch {
        if (!cancelled) {
          router.replace(`/courier/location?redirect=${encodeURIComponent(pathname)}`);
        }
      } finally {
        busy.current = false;
      }
    }

    // Initial check on mount.
    check();

    // Re-check whenever the courier returns to the tab/window.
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
  }, [pathname, router]);

  return null;
}
