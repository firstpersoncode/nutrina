import 'server-only';
import {
  getSiteConfig as _getSiteConfig,
  type SiteConfigRow,
} from '@/app/(operational-dashboard)/api/repositories/site-config';

import { cache } from 'react';

// const basePath = "/v1/site-config"

export const getSiteConfig = cache(
  async function getSiteConfig(): Promise<SiteConfigRow> {
    // return serverGet<SiteConfigRow>(basePath);

    return _getSiteConfig();
  },
);