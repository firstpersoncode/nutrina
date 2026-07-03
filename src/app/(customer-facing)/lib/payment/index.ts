import "server-only";
import crypto from "node:crypto";
// midtrans-client ships no types; declared in src/types/midtrans-client.d.ts
import midtransClient from "midtrans-client";
import { env } from "@/app/(customer-facing)/lib/env";

interface SnapCreateParams {
  orderId: string;
  grossAmount: number;
  customer: { name: string; email: string; phone: string };
}

function snap() {
  const cfg = env.midtrans();
  return new midtransClient.Snap({
    isProduction: cfg.isProduction,
    serverKey: cfg.serverKey,
    clientKey: cfg.clientKey,
  });
}

export async function createSnapTransaction(
  params: SnapCreateParams,
): Promise<{ token: string; redirectUrl: string }> {
  const res = await snap().createTransaction({
    transaction_details: { order_id: params.orderId, gross_amount: params.grossAmount },
    customer_details: {
      first_name: params.customer.name,
      email: params.customer.email,
      phone: params.customer.phone,
    },
    callbacks: { finish: `${env.appUrl()}/invoice/${params.orderId}` },
  });
  return { token: res.token, redirectUrl: res.redirect_url };
}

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
