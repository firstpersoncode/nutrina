// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { SiteConfigRow } from '@/app/(customer-facing)/api/repositories/site-config';
import { HANDLER_GET as _getSiteConfig } from '../(routes)/customer/server/v1/site-config/handler';

// const basePath = "/v1/site-config"

export async function getSiteConfig(): Promise<SiteConfigRow> {
  // return serverGet<SiteConfigRow>(basePath);

  return _getSiteConfig();
}
