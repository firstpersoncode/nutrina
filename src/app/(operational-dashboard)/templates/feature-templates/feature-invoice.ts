import type { TemplateStructure } from '../page-templates/types';

export const NAME = 'feature-invoice';

export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: 'Invoice page',
  fields: [
    {
      type: 'text',
      key: 'featuredTitle',
      label: 'Featured Title',
    },
  ],
};
