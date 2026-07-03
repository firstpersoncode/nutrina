import { asc, desc, ilike, or, type SQL } from "drizzle-orm";
import { customers } from "@/db/schema";
import {
  normalizeSortColumn,
  type CustomerSortColumn,
} from "./configs/sortable";

export interface CustomerListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
}

export interface CustomerListQuery {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: CustomerSortColumn;
}

const columnMap = {
  name: customers.name,
  email: customers.email,
  createdAt: customers.createdAt,
} as const;

/** Build the search filter: name OR email OR phone contains q. */
export function buildCustomerSearch(q?: string): SQL | undefined {
  const term = q?.trim();
  if (!term) return undefined;
  const like = `%${term}%`;
  return or(
    ilike(customers.name, like),
    ilike(customers.email, like),
    ilike(customers.phone, like),
  );
}

/** Turn list params into a concrete Drizzle query plan. */
export function buildCustomerListQuery(
  input: CustomerListInput,
): CustomerListQuery {
  const sortColumn = normalizeSortColumn(input.sort);
  const col = columnMap[sortColumn];
  const orderBy = input.order === "asc" ? asc(col) : desc(col);
  const where = buildCustomerSearch(input.q);

  return {
    where,
    orderBy,
    limit: input.pageSize,
    offset: (input.page - 1) * input.pageSize,
    sortColumn,
  };
}
