import "server-only";
import crypto from "node:crypto";
import { env } from "@/app/(customer-facing)/lib/env";

export function verifyNotificationSignature(payload: {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
}): boolean {
  const cfg = env.midtrans();
  const raw = payload.order_id + payload.status_code + payload.gross_amount + cfg.serverKey;
  const hash = crypto.createHash("sha512").update(raw).digest("hex");
  return hash === payload.signature_key;
}

export type MidtransStatus =
  | "capture" | "settlement" | "pending" | "deny" | "cancel" | "expire" | "failure" | "refund";

export function mapPaymentStatus(status: MidtransStatus): "pending" | "paid" | "expired" {
  switch (status) {
    case "capture":
    case "settlement":
      return "paid";
    case "expire":
    case "cancel":
    case "deny":
    case "failure":
      return "expired";
    default:
      return "pending";
  }
}
