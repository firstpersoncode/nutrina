import { listActivePaymentMethods } from "@/app/(customer-facing)/api/repositories/payment-methods";

export async function HANDLER_GET() {
  return listActivePaymentMethods();
}
