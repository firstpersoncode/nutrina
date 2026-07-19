import { idr } from "@/app/(customer-facing)/lib/format";

/** Payment-proof message prefilled with the invoice code. */
export function paymentProofMessage(invoiceCode: string, total: number): string {
  return [
    "Hi Nutrina, here is my payment proof for:",
    `• Invoice: ${invoiceCode}`,
    `• Total: ${idr(total)}`,
    "(attaching the transfer receipt image)",
  ].join("\n");
}
