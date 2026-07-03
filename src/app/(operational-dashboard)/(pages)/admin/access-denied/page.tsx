import Link from "next/link";

export const metadata = { title: "Access denied" };

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-4 text-center">
      <h1 className="text-3xl font-semibold text-red-600">Access denied</h1>
      <p className="max-w-md text-gray-600">
        Your access level is not sufficient to view this page. Contact an
        administrator if you believe this is a mistake.
      </p>
      <Link
        href="/admin"
        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
