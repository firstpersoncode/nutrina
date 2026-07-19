import "server-only";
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
