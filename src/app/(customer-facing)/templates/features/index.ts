import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';

export const FEATURE_TEMPLATES: Record<
  string,
  ComponentType<{
    content: Record<string, unknown>;
    params: Promise<{ slug: string[] }>;
    searchParams?: Promise<Record<string, string | undefined>>;
  }>
> = {
  'feature-order': dynamic(() => import('./feature-order')),
  'feature-customer': dynamic(() => import('./feature-customer')),
  'feature-invoice': dynamic(() => import('./feature-invoice')),
};
