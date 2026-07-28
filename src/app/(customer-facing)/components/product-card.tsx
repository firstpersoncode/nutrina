import { Link } from "@/app/(customer-facing)/i18n/navigation";
import Image from "next/image";
import { idr } from "../lib/format";
import { applyDiscount } from "../lib/order-pricing";

export interface ProductCardData {
  id: string;
  code: string | null;
  title: string;
  price: number;
  pictures: string[];
  labels: string[];
  promo?: { discountPercent: number | null; discountAmount: number | null; status: string } | null;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const img = product.pictures[0];
  const promo = product.promo && product.promo.status === "active" ? product.promo : null;
  const discounted = promo ? applyDiscount(product.price, promo) : product.price;
  return (
    <Link
      href={`/products/${product.code ?? product.id}`}
      className="group block overflow-hidden rounded-lg border bg-white transition hover:shadow-md"
    >
      <div className="relative aspect-square bg-gray-100">
        {img ? (
          <Image src={img} alt={product.title} fill className="object-cover" sizes="(max-width:768px) 50vw, 25vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">No image</div>
        )}
      </div>
      <div className="p-3">
        <div className="line-clamp-1 font-medium">{product.title}</div>
        {promo ? (
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-brand-dark">{idr(discounted)}</span>
            <span className="text-xs text-gray-400 line-through">{idr(product.price)}</span>
          </div>
        ) : (
          <div className="mt-1 text-brand-dark">{idr(product.price)}</div>
        )}
        {product.labels.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {product.labels.slice(0, 3).map((l) => (
              <span key={l} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{l}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
