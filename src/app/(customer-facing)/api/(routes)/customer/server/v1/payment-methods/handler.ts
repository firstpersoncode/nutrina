import { listActivePaymentMethods } from "@/app/(customer-facing)/api/repositories/payment-methods";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET() {
  return listActivePaymentMethods();
});
