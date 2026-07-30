"use client";

import { useState } from "react";
import { LocationPicker, type LatLng } from "@/app/(customer-facing)/components/location-picker";
import type { ResolvedLocation } from "@/app/(customer-facing)/components/location-map";
import { PROVINCE_NAMES, citiesForProvince } from "@/app/(customer-facing)/lib/id-regions";
import type { LocationFieldValue } from "@/app/(customer-facing)/lib/format";

/**
 * Dynamic-form 'location' field: starts as a plain button. Clicking it
 * requests the browser's geolocation permission — if denied/unavailable, the
 * field stays empty and renders as the button again (with an error). Once
 * granted, it renders the same map-pin + detailed-address + province/city
 * picker used on the customer-info address form.
 */
export function DynamicFormLocationField({
  value,
  onChange,
  buttonLabel,
}: {
  value: LocationFieldValue | null | undefined;
  onChange: (v: LocationFieldValue) => void;
  buttonLabel?: string;
}) {
  const [requesting, setRequesting] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [started, setStarted] = useState(
    typeof value?.lat === "number" && typeof value?.lng === "number",
  );

  function requestLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setPermissionError("Location isn't supported on this device/browser");
      return;
    }
    setRequesting(true);
    setPermissionError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRequesting(false);
        setStarted(true);
        onChange({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          province: value?.province ?? "",
          city: value?.city ?? "",
          address: value?.address ?? "",
        });
      },
      () => {
        setRequesting(false);
        setPermissionError("Location permission denied — tap to try again");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  if (!started) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={requestLocation}
          disabled={requesting}
          className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
        >
          {requesting ? "Getting location…" : buttonLabel || "Share my location"}
        </button>
        {permissionError && <p className="text-xs text-red-600">{permissionError}</p>}
      </div>
    );
  }

  const loc: LatLng | null =
    typeof value?.lat === "number" && typeof value?.lng === "number"
      ? { lat: value.lat, lng: value.lng }
      : null;

  // Replacing the pin clears province/city (re-pick for the new spot); the
  // detailed address is prefilled from the map's reverse-geocode.
  function onPick(v: LatLng) {
    onChange({ ...value, lat: v.lat, lng: v.lng, province: "", city: "" } as LocationFieldValue);
  }
  function handleResolve(info: ResolvedLocation) {
    if (info.label) onChange({ ...value, address: info.label } as LocationFieldValue);
  }

  return (
    <div className="space-y-2">
      <LocationPicker value={loc} onChange={onPick} onResolve={handleResolve} />
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <select
          className="input"
          value={value?.province ?? ""}
          onChange={(e) => onChange({ ...value, province: e.target.value, city: "" } as LocationFieldValue)}
        >
          <option value="">Select province…</option>
          {[...new Set([...PROVINCE_NAMES, value?.province].filter(Boolean))].map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          className="input"
          value={value?.city ?? ""}
          onChange={(e) => onChange({ ...value, city: e.target.value } as LocationFieldValue)}
          disabled={!value?.province}
        >
          <option value="">{value?.province ? "Select city…" : "Select province first"}</option>
          {[...new Set([...citiesForProvince(value?.province ?? ""), value?.city].filter(Boolean))].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <textarea
        className="input"
        rows={3}
        placeholder="Detailed address (street, building/house no., unit, RT/RW, landmark)"
        value={value?.address ?? ""}
        onChange={(e) => onChange({ ...value, address: e.target.value } as LocationFieldValue)}
      />
    </div>
  );
}
