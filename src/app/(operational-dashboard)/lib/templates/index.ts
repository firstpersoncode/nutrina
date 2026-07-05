import type { TemplateStructure } from "./types";
import { NAME as DEMO_TEMPLATE_NAME, STRUCTURE as DEMO_TEMPLATE } from "./demo-template";

// Developer registry: to add a template, create its file and register it here.
export const TEMPLATES: Record<string, TemplateStructure> = {
  [DEMO_TEMPLATE_NAME]: DEMO_TEMPLATE,
};

export const TEMPLATE_NAMES: string[] = [DEMO_TEMPLATE_NAME];

export function getTemplate(name: string): TemplateStructure | null {
  return TEMPLATES[name] ?? null;
}

export type { FieldSpec, TemplateStructure } from "./types";
