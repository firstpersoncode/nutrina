import type { TemplateStructure } from '../page-templates/types';

export const NAME = 'feature-customer';

export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: 'Customer page',
  fields: [
    {
      type: 'text',
      key: 'tagLineExistingUser',
      label: 'Tagline (Existing User)',
    },
    { type: 'text', key: 'tagLineNewUser', label: 'Tagline (New User)' },
    { type: 'text', key: 'ctaLabel', label: 'CTA Label' },
  ],
};
