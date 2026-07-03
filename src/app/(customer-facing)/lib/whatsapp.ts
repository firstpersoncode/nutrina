import { idr } from "./format";

/** Build a wa.me link to the admin with a prefilled message. */
export function adminWaLink(adminPhone: string, message: string): string | undefined {
  const digits = adminPhone.replace(/[^\d]/g, "");
  if (!digits) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Order inquiry message prefilled with product identity (id, sku, price, link). */
export function orderInquiryMessage(
  product: { id: string; code: string | null; title: string; sku: string | null; price: number },
  productUrl: string,
): string {
  const lines = [
    "Hi Nutrina, I'd like to order this product:",
    `• ${product.title}`,
    product.code ? `• Product: ${product.code}` : null,
    product.sku ? `• SKU: ${product.sku}` : null,
    `• Price: ${idr(product.price)}`,
    `• Link: ${productUrl}`,
  ].filter(Boolean);
  return lines.join("\n");
}

export function contactAdminMessage(): string {
  return "Hi Nutrina, I'd like to contact admin.";
}

/** Payment-proof message prefilled with the invoice code. */
export function paymentProofMessage(invoiceCode: string, total: number): string {
  return [
    "Hi Nutrina, here is my payment proof for:",
    `• Invoice: ${invoiceCode}`,
    `• Total: ${idr(total)}`,
    "(attaching the transfer receipt image)",
  ].join("\n");
}
