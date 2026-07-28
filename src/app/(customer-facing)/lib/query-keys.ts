"use client";

export const queryKeys = {
  customer: {
    me: () => ["customer", "me"] as const,
  },
  orders: {
    all: () => ["orders"] as const,
  },
  refunds: {
    all: () => ["refunds"] as const,
    open: (orderId: string) => ["refunds", "open", orderId] as const,
  },
  paymentMethods: {
    active: () => ["payment-methods", "active"] as const,
  },
  siteConfig: {
    get: () => ["site-config"] as const,
  },
  products: {
    all: () => ["products"] as const,
    list: (params: Record<string, unknown>) =>
      ["products", "list", params] as const,
  },
  blogs: {
    all: () => ["blogs"] as const,
    list: (params: Record<string, unknown>) =>
      ["blogs", "list", params] as const,
  },
  promos: {
    all: () => ["promos"] as const,
    list: (params: Record<string, unknown>) =>
      ["promos", "list", params] as const,
  },
  search: {
    q: (term: string, locale: string) => ["search", "q", term, locale] as const,
  },
} as const;
