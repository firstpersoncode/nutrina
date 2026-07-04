// Customer-facing env access (module-owned).
function required(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required env var: ${key}`);
  return v;
}
function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  appUrl: () => optional("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  adminWhatsapp: () => optional("ADMIN_WHATSAPP", ""),
  midtrans: () => ({
    serverKey: required("MIDTRANS_SERVER_KEY"),
    clientKey: required("MIDTRANS_CLIENT_KEY"),
    isProduction: optional("MIDTRANS_IS_PRODUCTION", "false") === "true",
  }),
  jwtSecret: () => required("JWT_SECRET"),
};

export const publicEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  s3PublicUrl: process.env.NEXT_PUBLIC_S3_PUBLIC_URL ?? "",
};

/** Build a public file URL from a stored object key (passes absolute URLs through). */
export function fileUrl(key: string | null | undefined): string {
  if (!key) return "";
  if (/^https?:\/\//i.test(key)) return key; // legacy rows stored absolute urls
  const base = publicEnv.s3PublicUrl.replace(/\/+$/, "");
  return `${base}/${key.replace(/^\/+/, "")}`;
}
