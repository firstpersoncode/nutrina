"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentAdmin } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { SignInForm } from "./components/sign-in-form";

export default function AdminSignInPage() {
  const { data: admin, isLoading } = useCurrentAdmin();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (admin) router.replace("/admin");
  }, [admin, isLoading, router]);

  if (isLoading || admin) {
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
        <p className="mb-6 text-sm text-gray-500">Operational dashboard</p>
        <Suspense>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
