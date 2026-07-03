import { Suspense } from "react";
import { getCurrentAdmin } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { redirect } from "next/navigation";
import { SignInForm } from "./components/sign-in-form";

export const metadata = { title: "Sign in" };

export default async function AdminSignInPage() {
  // Already signed in? skip the form.
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");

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
