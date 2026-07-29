import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { FormConfig } from "@/db/schema";

export const PAGE_TEMPLATES: Record<
  string,
  ComponentType<{
    content: Record<string, unknown>;
    formConfig?: FormConfig;
    slug?: string;
  }>
> = {
  "page-home": dynamic(() => import("./page-home")),
  "page-about": dynamic(() => import("./page-about")),
  "page-contact": dynamic(() => import("./page-contact")),
  "page-products": dynamic(() => import("./page-products")),
  "page-promo": dynamic(() => import("./page-promo")),
  "page-blog": dynamic(() => import("./page-blog")),
  "page-search": dynamic(() => import("./page-search")),
};
