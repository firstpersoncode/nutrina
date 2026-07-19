import type { ComponentType } from "react";
import type { PublicPromo } from "@/app/(customer-facing)/api/repositories/types";
import dynamic from "next/dynamic";

export const PROMO_TEMPLATES: Record<
  string,
  ComponentType<{
    promo: PublicPromo;
    content: Record<string, unknown>;
  }>
> = {
  "promo-detail": dynamic(() => import("./promo-detail")),
};