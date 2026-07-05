import type { ComponentType } from "react";
import { DemoTemplate } from "./demo-template";
import PageHomeTemplate from "./page-home";
import PageAboutTemplate from "./page-about";
import PageContactTemplate from "./page-contact";
import PageProductsTemplate from "./page-products";
import PagePromoTemplate from "./page-promo";
import PageBlogTemplate from "./page-blog";

// FE render registry: map a page's template name → its render component.
// Add a component here when a new template is introduced.
export const PAGE_TEMPLATES: Record<
  string,
  ComponentType<{
    content: Record<string, unknown>;
    searchParams?: Record<string, string | undefined>;
  }>
> = {
  "demo-template": DemoTemplate,
  "page-home": PageHomeTemplate,
  "page-about": PageAboutTemplate,
  "page-contact": PageContactTemplate,
  "page-products": PageProductsTemplate,
  "page-promo": PagePromoTemplate,
  "page-blog": PageBlogTemplate,
};
