"use client";

import { Link } from "@/app/(customer-facing)/i18n/navigation";
import { useSearchParams } from "next/navigation";

/** Client pagination: reads query params via useSearchParams(). */
export function Pager({
  basePath,
  page,
  totalPages,
}: {
  basePath: string;
  page: number;
  totalPages: number;
}) {
  const sp = useSearchParams();

  if (totalPages <= 1) return null;

  function href(p: number) {
    const next = new URLSearchParams(sp.toString());
    next.set("page", String(p));
    return `${basePath}?${next.toString()}`;
  }

  return (
    <div className="mt-8 flex items-center justify-center gap-2 text-sm">
      {page > 1 ? (
        <Link href={href(page - 1)} className="rounded-md border px-3 py-1.5 hover:bg-gray-50">Prev</Link>
      ) : (
        <span className="rounded-md border px-3 py-1.5 opacity-40">Prev</span>
      )}
      <span className="px-2 text-gray-500">Page {page} / {totalPages}</span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className="rounded-md border px-3 py-1.5 hover:bg-gray-50">Next</Link>
      ) : (
        <span className="rounded-md border px-3 py-1.5 opacity-40">Next</span>
      )}
    </div>
  );
}
