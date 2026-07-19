"use client";

import dynamic from "next/dynamic";
import type { ResolvedLocation } from "./location-map";

// Leaflet touches `window`; load the map only on the client.
const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-lg border bg-gray-100" />,
});

export interface LatLng {
  lat: number;
  lng: number;
}

export function LocationPicker({
  value,
  onChange,
  onResolve,
}: {
  value: LatLng | null;
  onChange: (v: LatLng) => void;
  onResolve?: (info: ResolvedLocation) => void;
}) {
  return <LocationMap value={value} onChange={onChange} onResolve={onResolve} />;
}
