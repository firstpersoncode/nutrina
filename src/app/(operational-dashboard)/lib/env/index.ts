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
  sessionCookieName: () => optional("SESSION_COOKIE_NAME", "nutrina_session"),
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
};
