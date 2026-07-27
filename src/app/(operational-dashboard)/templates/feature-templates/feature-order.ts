import type { TemplateStructure } from '../page-templates/types';

export const NAME = 'feature-order';

export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: 'Order page',
  fields: [
    { type: 'text', key: 'title', label: 'Title' },
    { type: 'text', key: 'tagline', label: 'Tagline' },
    { type: 'text', key: 'ctaLabel', label: 'CTA Label' },
    {
      type: 'text',
      key: 'productsPath',
      label: 'Products path',
      default: '/products',
    },
    {
      type: 'text',
      key: 'authPath',
      label: 'Auth path',
      default: '/f/customer',
    },
    {
      type: 'text',
      key: 'invoicePath',
      label: 'Invoice path',
      default: '/f/invoice',
    },
  ],
};
