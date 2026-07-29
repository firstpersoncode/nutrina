// Operational-dashboard env access (module-owned).
import type { NextRequest } from "next/server";

function required(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required env var: ${key}`);
  return v;
}
function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

/**
 * Resolve the public base URL for link generation.
 *
 * Prefers the explicitly configured NEXT_PUBLIC_APP_URL so it stays stable
 * across redirects/edge hops. When unset (e.g. missing prod config), derives
 * the base URL from the incoming request headers (x-forwarded-host/proto) so
 * generated links never fall back to http://localhost:3000 in production.
 */
export function resolveAppUrl(req?: NextRequest): string {
  const configured = optional("NEXT_PUBLIC_APP_URL", "").replace(/\/+$/, "");
  if (configured) return configured;

  if (req) {
    const xfProto = req.headers.get("x-forwarded-proto");
    const xfHost = req.headers.get("x-forwarded-host");
    const host = xfHost ?? req.headers.get("host");
    if (host) {
      const proto = xfProto ?? (host.startsWith("localhost") ? "http" : "https");
      return `${proto}://${host}`;
    }
  }

  return "http://localhost:3000";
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
  googleSheets: () => ({
    clientEmail: required("GOOGLE_SHEETS_CLIENT_EMAIL"),
    privateKey: required("GOOGLE_SHEETS_PRIVATE_KEY").replace(/\\n/g, "\n"),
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
