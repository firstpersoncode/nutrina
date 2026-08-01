import { describe, expect, it } from "vitest";
import { buildProductListQuery } from "../product-query";

describe("buildProductListQuery", () => {
  it("no filters → undefined where", () => {
    const q = buildProductListQuery({ page: 1, pageSize: 20 });
    expect(q.where).toBeUndefined();
    expect(q.sortColumn).toBe("createdAt");
  });

  it("combines search + label + status", () => {
    const q = buildProductListQuery({
      page: 1,
      pageSize: 20,
      q: "bowl",
      filters: { label: "vegan", status: "active" },
      sort: "price",
      order: "asc",
    });
    expect(q.where).toBeDefined();
    expect(q.sortColumn).toBe("price");
  });

  it("ignores invalid status", () => {
    const q = buildProductListQuery({
      page: 1,
      pageSize: 20,
      filters: { status: "bogus" },
    });
    expect(q.where).toBeUndefined();
  });
});
