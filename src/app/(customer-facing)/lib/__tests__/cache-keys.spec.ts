import { describe, expect, it } from "vitest";
import {
  cacheKeys,
  cacheTags,
  cacheTtl,
  stableHash,
} from "@/app/(customer-facing)/lib/cacheKeys";

describe("stableHash", () => {
  it("is stable regardless of object key order", () => {
    expect(stableHash({ a: 1, b: 2 })).toBe(stableHash({ b: 2, a: 1 }));
  });
  it("distinguishes different values", () => {
    expect(stableHash({ a: 1 })).not.toBe(stableHash({ a: 2 }));
  });
  it("handles arrays and primitives", () => {
    expect(stableHash([1, 2, 3])).toBe(stableHash([1, 2, 3]));
    expect(stableHash("x")).toBe(stableHash("x"));
  });
});

describe("cacheKeys", () => {
  it("exposes stable, prefixed key parts per entity", () => {
    expect(cacheKeys.product.byCode).toBe("product:by-code");
    expect(cacheKeys.blog.bySlug).toBe("blog:by-slug");
    expect(cacheKeys.page.bySlug).toBe("page:by-slug");
    expect(cacheKeys.siteConfig.get).toBe("site-config:global");
  });
});

describe("cacheTags", () => {
  it("collection tags are constant strings", () => {
    expect(cacheTags.products).toBe("products");
    expect(cacheTags.blogs).toBe("blogs");
  });
  it("per-record tags are derived from the identifier", () => {
    expect(cacheTags.product("SKU-1")).toBe("product:SKU-1");
    expect(cacheTags.order("INV-9")).toBe("order:INV-9");
    expect(cacheTags.customer("u-1")).toBe("customer:u-1");
  });
});

describe("cacheTtl", () => {
  it("public catalog TTLs are longer than user-specific ones", () => {
    expect(cacheTtl.product).toBeGreaterThan(cacheTtl.order);
    expect(cacheTtl.blog).toBeGreaterThan(cacheTtl.customer);
  });
});
