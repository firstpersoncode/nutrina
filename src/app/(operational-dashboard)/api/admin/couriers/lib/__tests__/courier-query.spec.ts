import { describe, expect, it } from "vitest";
import { buildCourierListQuery } from "../courier-query";

describe("buildCourierListQuery", () => {
  it("defaults sort to createdAt and computes offset", () => {
    const q = buildCourierListQuery({ page: 2, pageSize: 10 });
    expect(q.sortColumn).toBe("createdAt");
    expect(q.offset).toBe(10);
    expect(q.limit).toBe(10);
    expect(q.where).toBeUndefined();
  });

  it("builds search filter and honors sort", () => {
    const q = buildCourierListQuery({
      page: 1,
      pageSize: 20,
      sort: "name",
      order: "asc",
      q: "joko",
    });
    expect(q.sortColumn).toBe("name");
    expect(q.where).toBeDefined();
  });

  it("ignores non-whitelisted sort", () => {
    const q = buildCourierListQuery({ page: 1, pageSize: 20, sort: "phone" });
    expect(q.sortColumn).toBe("createdAt");
  });
});
