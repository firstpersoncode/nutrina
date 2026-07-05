import Link from "next/link";

/** Server-friendly pagination: builds hrefs preserving existing query params. */
export function Pager({
  basePath,
  searchParams,
  page,
  totalPages,
}: {
  basePath: string;
  searchParams?: Record<string, string | undefined>;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  function href(p: number) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams || {})) {
      if (v && k !== "page") sp.set(k, v);
    }
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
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
