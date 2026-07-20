"use client";

import { useSearchParams } from "next/navigation";
import { useQueryPromos, type PromosResponse } from "@/app/(customer-facing)/api/services/client.promos";
import { PromoCard } from "@/app/(customer-facing)/components/promo-card";
import { PromoTabs } from "./promo-tabs";
import { Pager } from "@/app/(customer-facing)/components/pager";
import { useMemo } from "react";

export default function PromoList({ initialData }: { initialData?: PromosResponse }) {
  const sp = useSearchParams();
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const label = sp.get("label") ?? undefined;

  const { data: promo, isLoading } = useQueryPromos(
    { page, pageSize: 9, label },
  );

  const data = useMemo(() => {
    if (!promo?.data?.length) return initialData;
    return promo;
  }, [promo, initialData]);

  return (
    <div>
      <div className='mb-6'>
        <PromoTabs labels={data?.allLabels ?? []} />
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading…</p>
      ) : data && data.data.length === 0 ? (
        <p className='text-gray-500'>No promos found.</p>
      ) : (
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {data?.data.map((p) => (
            <PromoCard key={p.id} promo={p} />
          ))}
        </div>
      )}
      <Pager
        basePath='/promo'
        page={data?.page ?? page}
        totalPages={data?.totalPages ?? 1}
      />
    </div>
  );
}
