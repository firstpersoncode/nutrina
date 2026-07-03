const COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  active: "bg-blue-100 text-blue-800",
  prepared: "bg-indigo-100 text-indigo-800",
  picked: "bg-purple-100 text-purple-800",
  delivered: "bg-teal-100 text-teal-800",
  completed: "bg-green-100 text-green-800",
  finished: "bg-green-100 text-green-800",
  paid: "bg-green-100 text-green-800",
  refunded: "bg-green-100 text-green-800",
  requested: "bg-amber-100 text-amber-800",
  cancelled: "bg-red-100 text-red-800",
  expired: "bg-gray-200 text-gray-700",
  draft: "bg-gray-100 text-gray-600",
  archived: "bg-gray-200 text-gray-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
        COLORS[status] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}
