// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { SearchResults } from '@/app/(customer-facing)/api/repositories/search';
import { HANDLER_GET as _searchCatalog } from '../(routes)/customer/server/v1/search/handler';

// const basePath = "/v1/search"

export async function searchCatalog(q: string): Promise<SearchResults> {
  // return serverGet<SearchResults>(
  //   `${basePath}?q=${encodeURIComponent(q)}`,
  // );

  return _searchCatalog(q);
}
