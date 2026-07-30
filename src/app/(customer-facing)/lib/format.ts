export const idr = (n: number | null | undefined): string =>
  `Rp${(n ?? 0).toLocaleString("id-ID")}`;

export const shortDate = (d: Date | string | null | undefined): string =>
  d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";

export interface LocationFieldValue {
  lat: number;
  lng: number;
  province?: string;
  city?: string;
  address?: string;
}

/** Combines a dynamic-form 'location' field value into one string — this is
 * what actually gets written to the connected Google Sheet's column. */
export function formatLocationValue(v: LocationFieldValue | null | undefined): string {
  if (!v || typeof v.lat !== "number" || typeof v.lng !== "number") return "";
  const parts = [v.address, v.city, v.province].filter(Boolean);
  const label = parts.join(", ");
  return label ? `${label} (${v.lat}, ${v.lng})` : `${v.lat}, ${v.lng}`;
}
