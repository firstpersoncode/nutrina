// Whitelist of columns admins may sort the customer table by.
export const CUSTOMER_SORT_COLUMNS = ["name", "email", "createdAt"] as const;

export type CustomerSortColumn = (typeof CUSTOMER_SORT_COLUMNS)[number];

export const DEFAULT_CUSTOMER_SORT: CustomerSortColumn = "createdAt";

export function normalizeSortColumn(input?: string): CustomerSortColumn {
  return (CUSTOMER_SORT_COLUMNS as readonly string[]).includes(input ?? "")
    ? (input as CustomerSortColumn)
    : DEFAULT_CUSTOMER_SORT;
}
