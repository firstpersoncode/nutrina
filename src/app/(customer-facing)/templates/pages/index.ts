import type { ComponentType } from "react";
import dynamic from "next/dynamic";

export const PAGE_TEMPLATES: Record<
  string,
  ComponentType<{
    content: Record<string, unknown>;
    params?: Record<string, string>;
    pathname?: string;
    searchParams?: Record<string, string | undefined>;
  }>
> = {
  "page-home": dynamic(() => import("./page-home")),
  "page-about": dynamic(() => import("./page-about")),
  "page-contact": dynamic(() => import("./page-contact")),
  "page-products": dynamic(() => import("./page-products")),
  "page-promo": dynamic(() => import("./page-promo")),
  "page-blog": dynamic(() => import("./page-blog")),
  "page-order": dynamic(() => import("./page-order")),
  "page-customer": dynamic(() => import("./page-customer")),
  "page-invoice": dynamic(() => import("./page-invoice")),
};