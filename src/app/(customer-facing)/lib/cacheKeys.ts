// Rule 6 — consistent cache-key + tag naming strategy.
//
// Every Redis key is fully derived from its arguments here, so keys are
// deterministic, greppable, and free of ad-hoc strings. Tags are shared
// across Layer 1 (Redis, via `invalidateTags`) and Layer 2 (Next.js Data
// Cache, via `revalidateTag`), so a single `revalidate({ tags })` call
// purges both layers consistently.

/** Deterministic hash for object/array arguments (stable key component). */
export function stableHash(value: unknown): string {
  const json = JSON.stringify(value, (_k, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.keys(v as Record<string, unknown>)
          .sort()
          .reduce<Record<string, unknown>>((acc, k) => {
            acc[k] = (v as Record<string, unknown>)[k];
            return acc;
          }, {})
      : v,
  );
  let h = 5381;
  for (let i = 0; i < json.length; i++) {
    h = ((h << 5) + h + json.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

/** TTL policy (seconds). Public catalog is long-lived; user data is short. */
export const cacheTtl = {
  product: 60 * 60, // 1h
  promo: 60 * 60,
  blog: 60 * 60,
  page: 60 * 60,
  feature: 60 * 60,
  siteConfig: 30 * 60, // 30m
  paymentMethod: 60 * 60,
  search: 60, // 1m — derived from catalog, short
  order: 60, // user-specific
  customer: 60, // user-specific
  refund: 60, // user-specific
} as const;

/** Redis cache-key prefixes (Rule 6: `entity:scope`). Args are hashed in by `cache`. */
export const cacheKeys = {
  product: {
    byCode: 'product:by-code',
    list: 'product:list',
    labels: 'product:labels',
    related: 'product:related',
  },
  promo: {
    byCode: 'promo:by-code',
    list: 'promo:list',
    labels: 'promo:labels',
    productsForPromo: 'promo:products-for-promo',
  },
  blog: {
    bySlug: 'blog:by-slug',
    list: 'blog:list',
  },
  page: {
    all: 'pages:all',
    bySlug: 'page:by-slug',
  },
  feature: {
    bySlug: 'feature:by-slug',
  },
  siteConfig: {
    get: 'site-config:global',
  },
  paymentMethod: {
    active: 'payment-methods:active',
  },
  search: {
    q: 'search:q',
  },
  order: {
    byInvoiceCode: 'order:by-code',
  },
  customer: {
    byId: 'customer:by-id',
    byToken: 'customer:by-token',
  },
  refund: {
    openRequest: 'refund-request:open',
  },
} as const;

/**
 * Logical tags. These are the ONLY strings passed to `invalidateTags` and
 * `revalidateTag`, so the two cache layers always invalidate together.
 *
 * Granular per-id tags (e.g. `product:${code}`) let a single record be
 * purged without nuking the whole collection; collection tags (e.g.
 * `products`) purge list/label/related views when membership changes.
 */
export const cacheTags = {
  products: 'products',
  product: (code: string) => `product:${code}`,
  promos: 'promos',
  promo: (code: string) => `promo:${code}`,
  blogs: 'blogs',
  blog: (slug: string) => `blog:${slug}`,
  pages: 'pages',
  page: (slug: string) => `page:${slug}`,
  features: 'features',
  feature: (slug: string) => `feature:${slug}`,
  siteConfig: 'site-config',
  paymentMethods: 'payment-methods',
  search: 'search',
  order: (code: string) => `order:${code}`,
  orders: 'orders',
  customer: (id: string) => `customer:${id}`,
  customers: 'customers',
  refund: (orderId: string) => `refund:${orderId}`,
  refunds: 'refunds',
} as const;

/** Next.js Data Cache (Layer 2) key-part prefixes, mirroring the Redis keys. */
export const nextCacheKeyParts = {
  product: {
    byCode: ['customer', 'product', 'by-code'],
    list: ['customer', 'product', 'list'],
    labels: ['customer', 'product', 'labels'],
    related: ['customer', 'product', 'related'],
  },
  promo: {
    byCode: ['customer', 'promo', 'by-code'],
    list: ['customer', 'promo', 'list'],
    labels: ['customer', 'promo', 'labels'],
    productsForPromo: ['customer', 'promo', 'products-for-promo'],
  },
  blog: {
    bySlug: ['customer', 'blog', 'by-slug'],
    list: ['customer', 'blog', 'list'],
  },
  page: {
    all: ['customer', 'page', 'all'],
    bySlug: ['customer', 'page', 'by-slug'],
  },
  feature: {
    bySlug: ['customer', 'feature', 'by-slug'],
  },
  siteConfig: ['customer', 'site-config'],
  paymentMethod: ['customer', 'payment-methods'],
} as const;
