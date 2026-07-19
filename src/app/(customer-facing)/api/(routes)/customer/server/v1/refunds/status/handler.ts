import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { hasOpenRefundRequest } from "@/app/(customer-facing)/api/repositories/refunds";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(orderId: string): Promise<boolean> {
  const customerId = await getCustomerId();
  if (!customerId) throw new Error("Not authenticated");
  return hasOpenRefundRequest(orderId);
});
