import Link from "next/link";
import { getPublicProduct, promosForProduct } from "@/app/(customer-facing)/lib/catalog";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { applyDiscount } from "@/app/(customer-facing)/lib/order-pricing";
import { idr } from "../../lib/format";
import { OrderForm } from "./components/order-form";

export const metadata = { title: "Order" };

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const productCode = sp.product;
  const customerId = await getCustomerId();

  if (!productCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-600">No product selected.</p>
        <Link href="/products" className="mt-4 inline-block text-brand-dark hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  const product = await getPublicProduct(productCode);
  if (!product) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-center text-gray-600">Product not found.</div>;
  }

  if (!customerId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Almost there</h1>
        <p className="mt-2 text-gray-600">Save your delivery info before ordering.</p>
        <Link
          href={`/customer-info?redirect=${encodeURIComponent(`/order?product=${productCode}`)}`}
          className="mt-4 inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Enter my info
        </Link>
      </div>
    );
  }

  const promos = await promosForProduct(product.id);
  const autoPromo = promos.length === 1 ? promos[0] : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Place your order</h1>
      <p className="mt-2 text-gray-600">
        Choose your plan duration and preferred delivery time. Promos are applied
        automatically when eligible.
      </p>

      <div className="mt-6 space-y-2 rounded-lg border bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium">{product.title}</span>
          <span>{idr(product.price)}</span>
        </div>
        {autoPromo && (
          <>
            <div className="flex items-center justify-between text-sm text-brand-dark">
              <span>
                Promo <span className="font-mono">{autoPromo.code}</span>
                {autoPromo.discountPercent
                  ? ` (−${autoPromo.discountPercent}%)`
                  : autoPromo.discountAmount
                    ? ` (−${idr(autoPromo.discountAmount)})`
                    : ""}
              </span>
              <span>−{idr(product.price - applyDiscount(product.price, autoPromo))}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-2 font-semibold">
              <span>Total per delivery</span>
              <span className="text-brand-dark">{idr(applyDiscount(product.price, autoPromo))}</span>
            </div>
          </>
        )}
      </div>

      <div className="mt-6">
        <OrderForm
          productId={product.id}
          autoPromoCode={autoPromo?.code}
          promoOptions={promos.map((p) => ({ code: p.code, title: p.title }))}
        />
      </div>
    </div>
  );
}
