// Operational-dashboard env access (module-owned).
function required(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required env var: ${key}`);
  return v;
}
function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  jwtSecret: () => required("JWT_SECRET"),
  // Distinct per module so an admin and a courier signed in on the same
  // browser don't clobber each other's session cookie.
  sessionCookieName: () =>
    optional("ADMIN_SESSION_COOKIE_NAME", "nutrina_admin_session"),
  appUrl: () => optional("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  s3: () => ({
    endpoint: required("S3_ENDPOINT"),
    region: optional("S3_REGION", "auto"),
    accessKeyId: required("S3_ACCESS_KEY_ID"),
    secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
    bucket: required("S3_BUCKET"),
    publicUrl: optional("S3_PUBLIC_URL"),
  }),
};

export const publicEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  // Must be NEXT_PUBLIC_ so the browser can build file URLs from object keys.
  s3PublicUrl: process.env.NEXT_PUBLIC_S3_PUBLIC_URL ?? "",
};

/** Build a public file URL from a stored object key (passes absolute URLs through). */
export function fileUrl(key: string | null | undefined): string {
  if (!key) return "";
  if (/^https?:\/\//i.test(key)) return key; // legacy rows stored absolute urls
  const base = publicEnv.s3PublicUrl.replace(/\/+$/, "");
  return `${base}/${key.replace(/^\/+/, "")}`;
}
