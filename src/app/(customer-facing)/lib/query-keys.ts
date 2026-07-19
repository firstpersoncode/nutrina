"use client";

// Layer 5 — shared React Query key factory.
//
// Centralised query keys so every hook references the same tuple structure,
// making cache reads, invalidations, and cross-hook interactions predictable.
// Keys deliberately mirror the server-side cache tags (lib/cacheKeys.ts) so a
// mutation that purges a server tag can be paired with the matching client
// invalidation here.

export const queryKeys = {
  customer: {
    me: () => ["customer", "me"] as const,
  },
  orders: {
    all: () => ["orders"] as const,
    byInvoice: (code: string) => ["orders", "invoice", code] as const,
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
} as const;

// Backwards-compatible alias for the previous flat export in client.customers.
export const queryCustomerKeys = queryKeys.customer.me();
