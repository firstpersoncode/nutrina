"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentCourier } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/client";
import { CourierSignInForm } from "./components/courier-sign-in-form";

export default function CourierSignInPage() {
  const { data: courier, isLoading } = useCurrentCourier();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (courier) router.replace("/courier/delivery");
  }, [courier, isLoading, router]);

  if (isLoading || courier) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading…
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold text-brand-dark">Nutrina</h1>
        <p className="mb-6 text-sm text-gray-500">Courier sign in</p>
        <Suspense>
          <CourierSignInForm />
        </Suspense>
      </div>
    </main>
  );
}
