// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { PublicPage } from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _getAllPages } from '../(routes)/customer/server/v1/pages/handler';
import { HANDLER_GET as _getPageBySlug } from '../(routes)/customer/server/v1/pages/[slug]/handler';

// const basePath = "/v1/pages"

export async function getAllPages(): Promise<Partial<PublicPage>[]> {
  // const { pages } = await serverGet<{ pages: PublicPage[] }>(basePath);
  // return pages;

  return _getAllPages();
}

export async function getPageBySlug(
  slug: string,
): Promise<PublicPage | null> {
  // const { page } = await serverGet<{ page: PublicPage | null }>(
  //   `${basePath}/${encodeURIComponent(slug)}`,
  // );
  // return page;

  return _getPageBySlug(slug);
}
