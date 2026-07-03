import { describe, expect, it } from "vitest";
import { buildCustomerListQuery, buildCustomerSearch } from "../customer-query";
import {
  normalizeSortColumn,
  DEFAULT_CUSTOMER_SORT,
} from "../customer-query/configs/sortable";

describe("normalizeSortColumn", () => {
  it("accepts whitelisted columns", () => {
    expect(normalizeSortColumn("name")).toBe("name");
    expect(normalizeSortColumn("email")).toBe("email");
  });
  it("falls back to default for unknown/injection input", () => {
    expect(normalizeSortColumn("password")).toBe(DEFAULT_CUSTOMER_SORT);
    expect(normalizeSortColumn("name; drop table")).toBe(DEFAULT_CUSTOMER_SORT);
    expect(normalizeSortColumn(undefined)).toBe(DEFAULT_CUSTOMER_SORT);
  });
});

describe("buildCustomerSearch", () => {
  it("returns undefined when empty", () => {
    expect(buildCustomerSearch("")).toBeUndefined();
    expect(buildCustomerSearch("   ")).toBeUndefined();
    expect(buildCustomerSearch(undefined)).toBeUndefined();
  });
  it("returns a filter when q present", () => {
    expect(buildCustomerSearch("bob")).toBeDefined();
  });
});

describe("buildCustomerListQuery", () => {
  it("computes offset from page/pageSize", () => {
    const q = buildCustomerListQuery({
      page: 3,
      pageSize: 20,
      order: "desc",
    });
    expect(q.limit).toBe(20);
    expect(q.offset).toBe(40);
    expect(q.sortColumn).toBe(DEFAULT_CUSTOMER_SORT);
  });
  it("honors explicit sort column", () => {
    const q = buildCustomerListQuery({
      page: 1,
      pageSize: 10,
      order: "asc",
      sort: "name",
    });
    expect(q.sortColumn).toBe("name");
    expect(q.offset).toBe(0);
  });
});
