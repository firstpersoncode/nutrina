import { describe, expect, it } from "vitest";
import { buildPromoListQuery } from "../promo-query";

describe("buildPromoListQuery", () => {
  it("defaults sort, no where when empty", () => {
    const q = buildPromoListQuery({ page: 1, pageSize: 20 });
    expect(q.sortColumn).toBe("createdAt");
    expect(q.where).toBeUndefined();
  });

  it("supports title sort and combined filters", () => {
    const q = buildPromoListQuery({
      page: 1,
      pageSize: 20,
      sort: "title",
      q: "SUMMER",
      filters: { status: "active", label: "seasonal" },
    });
    expect(q.sortColumn).toBe("title");
    expect(q.where).toBeDefined();
  });
});
