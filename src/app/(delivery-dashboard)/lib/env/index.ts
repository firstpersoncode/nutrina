// Delivery-dashboard env access (module-owned).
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
    optional("COURIER_SESSION_COOKIE_NAME", "nutrina_courier_session"),
  appUrl: () => optional("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
};

export const publicEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};
