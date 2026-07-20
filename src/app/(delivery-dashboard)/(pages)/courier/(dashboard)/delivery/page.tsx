"use client";

import { useRequireCourierPage } from "@/app/(delivery-dashboard)/api/services/client.auth";
import { DeliveryBoard } from "./components/delivery-board";

export default function DeliveryPage() {
  const { courier, isLoading } = useRequireCourierPage("/courier/delivery");

  if (isLoading || !courier) return null;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Delivery</h1>
      <DeliveryBoard />
    </div>
  );
}
