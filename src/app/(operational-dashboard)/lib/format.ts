export const idr = (n: number | null | undefined): string =>
  `Rp${(n ?? 0).toLocaleString("id-ID")}`;

export const shortDate = (d: Date | string | null | undefined): string =>
  d ? new Date(d).toLocaleDateString("id-ID") : "—";

export const dateTime = (d: Date | string | null | undefined): string =>
  d ? new Date(d).toLocaleString("id-ID") : "—";
