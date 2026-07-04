"use client";

import { apiClient } from "@/app/(delivery-dashboard)/api/api-client";

export interface CourierPlace {
  lat: number;
  lng: number;
  province?: string;
  city?: string;
}

/** True only when the browser reports geolocation permission as granted. */
export async function isGeoGranted(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  if (!navigator.permissions?.query) return false;
  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    return status.state === "granted";
  } catch {
    return false;
  }
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation not supported on this device"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  });
}

async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ province?: string; city?: string }> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${lat}&lon=${lng}`,
      { headers: { Accept: "application/json" } },
    );
    const d = await res.json();
    const a = d.address ?? {};
    return {
      province: a.state,
      city: a.city || a.town || a.municipality || a.county,
    };
  } catch {
    return {};
  }
}

/** Request the device position and resolve its province/city. Prompts if needed. */
export async function getPositionAndPlace(): Promise<CourierPlace> {
  const pos = await getPosition();
  const { latitude: lat, longitude: lng } = pos.coords;
  const place = await reverseGeocode(lat, lng);
  return { lat, lng, ...place };
}

/** Persist the courier's current location (fire-and-forget on the caller). */
export async function saveCourierLocation(place: CourierPlace): Promise<void> {
  await apiClient.post("/api/courier/location", place);
}
