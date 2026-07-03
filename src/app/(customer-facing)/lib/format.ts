export const idr = (n: number | null | undefined): string =>
  `Rp${(n ?? 0).toLocaleString("id-ID")}`;

export const shortDate = (d: Date | string | null | undefined): string =>
  d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
