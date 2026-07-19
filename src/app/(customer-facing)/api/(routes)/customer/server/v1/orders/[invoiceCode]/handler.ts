import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { getOrderByInvoiceCode } from "@/app/(customer-facing)/api/repositories/orders";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(invoiceCode: string) {
  const customerId = await getCustomerId();
  if (!customerId) throw new Error("Not authenticated");

  const order = await getOrderByInvoiceCode(invoiceCode);
  if (!order || order.customerId !== customerId) return null;
  return order;
});
