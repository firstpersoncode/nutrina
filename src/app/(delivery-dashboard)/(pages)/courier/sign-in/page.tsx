import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentCourier } from "@/app/(delivery-dashboard)/api/courier/auth/services/server";
import { CourierSignInForm } from "./components/courier-sign-in-form";

export const metadata = { title: "Sign in" };

export default async function CourierSignInPage() {
  const courier = await getCurrentCourier();
  if (courier) redirect("/courier/delivery");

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
