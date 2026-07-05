import type { ComponentType } from "react";
import { DemoTemplate } from "./demo-template";

// FE render registry: map a page's template name → its render component.
// Add a component here when a new template is introduced.
export const PAGE_TEMPLATES: Record<
  string,
  ComponentType<{ content: Record<string, unknown> }>
> = {
  "demo-template": DemoTemplate,
};
