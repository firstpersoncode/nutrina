import type { TemplateStructure } from './types';

export const NAME = 'page-invoice';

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
