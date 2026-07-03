"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSignOut } from "@/app/(operational-dashboard)/api/admin/auth/services/client";

interface NavItem {
  label: string;
  href: string;
  minLevel: number;
}

// Access levels mirror OPERATIONAL_DASHBOARD.md.
const NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin", minLevel: 0 },
  { label: "OTP requests", href: "/admin/otp-requests", minLevel: 1 },
  { label: "Customer management", href: "/admin/customers", minLevel: 1 },
  { label: "Courier management", href: "/admin/couriers", minLevel: 1 },
  { label: "Product management", href: "/admin/products", minLevel: 0 },
  { label: "Promo management", href: "/admin/promos", minLevel: 0 },
  { label: "Order management", href: "/admin/orders", minLevel: 2 },
  { label: "Delivery management", href: "/admin/deliveries", minLevel: 2 },
  { label: "Payment management", href: "/admin/payments", minLevel: 3 },
  { label: "Payment methods", href: "/admin/payment-methods", minLevel: 3 },
  { label: "Refund management", href: "/admin/refunds", minLevel: 3 },
  { label: "Content management", href: "/admin/content", minLevel: 0 },
];

export function Sidebar({
  accessLevel,
  name,
}: {
  accessLevel: number;
  name?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useSignOut();

  const items = NAV.filter((n) => accessLevel >= n.minLevel);

  async function onSignOut() {
    await signOut.mutateAsync();
    router.replace("/admin/sign-in");
    router.refresh();
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-white">
      <div className="border-b p-4">
        <div className="text-lg font-semibold text-brand-dark">Nutrina</div>
        <div className="text-xs text-gray-500">Operational dashboard</div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {items.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm ${
                active
                  ? "bg-brand text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="mb-2 text-sm font-medium">{name ?? "Admin"}</div>
        <div className="mb-3 text-xs text-gray-500">Access level {accessLevel}</div>
        <button
          onClick={onSignOut}
          disabled={signOut.isPending}
          className="w-full rounded-md border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
        >
          {signOut.isPending ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
