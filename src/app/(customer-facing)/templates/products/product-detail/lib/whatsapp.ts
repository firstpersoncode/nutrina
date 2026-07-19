import { idr } from "@/app/(customer-facing)/lib/format";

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
