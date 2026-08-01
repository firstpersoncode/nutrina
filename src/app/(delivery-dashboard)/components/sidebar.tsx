"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCourierSignOut } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/client";

const NAV = [
  { label: "Delivery", href: "/courier/delivery" },
  { label: "Profile", href: "/courier/profile" },
];

export function Sidebar({
  name,
  companyName = "Nutrina",
  logo = null,
}: {
  name: string;
  companyName?: string;
  logo?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useCourierSignOut();

  async function onSignOut() {
    await signOut.mutateAsync();
    router.replace("/courier/sign-in");
    router.refresh();
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r bg-white">
      <div className="border-b p-4">
        <div className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={companyName} className="h-7 w-7 rounded object-contain" />
          ) : null}
          {companyName}
        </div>
        <div className="text-xs text-gray-500">Courier</div>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm ${
                active ? "bg-brand text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-4">
        <div className="mb-2 text-sm font-medium">{name}</div>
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
