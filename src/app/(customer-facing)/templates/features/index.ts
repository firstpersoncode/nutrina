import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { FormConfig } from '@/db/schema';

export const FEATURE_TEMPLATES: Record<
  string,
  ComponentType<{
    content: Record<string, unknown>;
    params: Promise<{ slug: string[] }>;
    searchParams?: Promise<Record<string, string | undefined>>;
    formConfig?: FormConfig;
    slug?: string;
  }>
> = {
  'feature-order': dynamic(() => import('./feature-order')),
  'feature-customer': dynamic(() => import('./feature-customer')),
  'feature-invoice': dynamic(() => import('./feature-invoice')),
};
