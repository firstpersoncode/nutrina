import { Suspense } from "react";
import { LocationActivation } from "./components/location-activation";

export const metadata = { title: "Enable location" };

export default function CourierLocationPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-gray-500">Loading…</div>}>
      <LocationActivation />
    </Suspense>
  );
}
