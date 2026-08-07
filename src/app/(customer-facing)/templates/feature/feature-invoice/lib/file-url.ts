/** Build a public file URL from a stored object key (passes absolute URLs through). */
export function fileUrl(key: string | null | undefined): string {
  if (!key) return "";
  if (/^https?:\/\//i.test(key)) return key; // legacy rows stored absolute urls
  const base = (process.env.NEXT_PUBLIC_S3_PUBLIC_URL ?? "").replace(/\/+$/, "");
  return `${base}/${key.replace(/^\/+/, "")}`;
}
