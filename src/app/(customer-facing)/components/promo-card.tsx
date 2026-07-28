import { Link } from "@/app/(customer-facing)/i18n/navigation";
import Image from "next/image";

export interface PromoCardData {
  id: string;
  code: string;
  title: string;
  pictures: string[];
  labels: string[];
}

export function PromoCard({ promo }: { promo: PromoCardData }) {
  const img = promo.pictures[0];
  return (
    <Link
      href={`/promo/${promo.code}`}
      className="group block overflow-hidden rounded-lg border bg-white transition hover:shadow-md"
    >
      <div className="relative aspect-video bg-gray-100">
        {img ? (
          <Image src={img} alt={promo.title} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">No image</div>
        )}
        <span className="absolute left-2 top-2 rounded bg-brand px-2 py-0.5 font-mono text-xs text-white">
          {promo.code}
        </span>
      </div>
      <div className="p-3">
        <div className="line-clamp-1 font-medium">{promo.title}</div>
      </div>
    </Link>
  );
}
