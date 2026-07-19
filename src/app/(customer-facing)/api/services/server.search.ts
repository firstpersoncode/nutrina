import type { SearchResults } from '@/app/(customer-facing)/api/repositories/search';
import { HANDLER_GET as _searchCatalog } from '../(routes)/customer/server/v1/search/handler';
import { cache } from 'react';

// Dynamic (user-input query): React per-request dedup + Redis (Layer 1, short
// TTL) in the repository. Not placed in the Next.js Data Cache — query input
// varies infinitely and a shared cache would have poor hit rates.
export const searchCatalog = cache(async function searchCatalog(
  q: string,
): Promise<SearchResults> {
  return _searchCatalog(q);
});
