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
  revalidateSecret: () => optional("REVALIDATE_SECRET", ""),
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
