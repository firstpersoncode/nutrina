"use client";

import type { ReactNode } from "react";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  result: Paginated<T>;
  rowKey: (row: T) => string;
  sort?: string;
  order?: "asc" | "desc";
  onSort?: (key: string) => void;
  onPage?: (page: number) => void;
  actions?: (row: T) => ReactNode;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  result,
  rowKey,
  sort,
  order,
  onSort,
  onPage,
  actions,
  emptyMessage = "No records found.",
}: DataTableProps<T>) {
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-600">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-4 py-3 ${c.className ?? ""}`}>
                  {c.sortable && onSort ? (
                    <button
                      onClick={() => onSort(c.key)}
                      className="flex items-center gap-1 font-medium"
                    >
                      {c.header}
                      {sort === c.key && <span>{order === "asc" ? "▲" : "▼"}</span>}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {result.data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {result.data.map((row) => (
              <tr key={rowKey(row)} className="border-b last:border-0 hover:bg-gray-50">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 ${c.className ?? ""}`}>
                    {c.render
                      ? c.render(row)
                      : String((row as Record<string, unknown>)[c.key] ?? "")}
                  </td>
                ))}
                {actions && (
                  <td className="px-4 py-3 text-right">{actions(row)}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">
          {result.total} total · page {result.page}/{result.totalPages}
        </span>
        {onPage && (
          <div className="flex gap-2">
            <button
              disabled={result.page <= 1}
              onClick={() => onPage(result.page - 1)}
              className="rounded-md border px-3 py-1.5 disabled:opacity-50"
            >
              Prev
            </button>
            <button
              disabled={result.page >= result.totalPages}
              onClick={() => onPage(result.page + 1)}
              className="rounded-md border px-3 py-1.5 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
