import { NextRequest } from "next/server";
import { handle, ok, errorResponse } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { getPublicProduct } from "@/app/(customer-facing)/api/repositories/products";
import { findCustomerById } from "@/app/(customer-facing)/api/repositories/customers";
import { activePromoOf } from "@/app/(customer-facing)/lib/promo";
import { verifyOrderLink } from "@/app/(customer-facing)/templates/pages/page-order/lib/order-link";

// GET /api/customer/client/v1/orders/verify?order=xxx
// Returns the product + customer data needed to render the order page.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const orderCode = sp.get("order");
    if (!orderCode) return errorResponse("Missing order code", 400);

    const link = await verifyOrderLink(orderCode);
    if (!link) return errorResponse("Invalid or expired order link", 404);

    const productCode = link.productId;
    if (!productCode) return errorResponse("No product selected", 404);

    const product = await getPublicProduct(productCode);
    if (!product) return errorResponse("Product not found", 404);

    const customerId = await getCustomerId();
    const customer = customerId ? await findCustomerById(customerId) : null;

    const autoPromo = activePromoOf(product);

    return ok({
      product: {
        id: product.id,
        title: product.title,
        price: product.price,
        template: product.template,
        code: product.code,
      },
      autoPromo: autoPromo
        ? {
            code: autoPromo.code,
            discountPercent: autoPromo.discountPercent ?? null,
            discountAmount: autoPromo.discountAmount ?? null,
          }
        : null,
      customer: customer
        ? {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            addresses: customer.addresses,
          }
        : null,
    });
  });
}
