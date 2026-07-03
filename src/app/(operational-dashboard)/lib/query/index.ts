import { asc, desc, ilike, or, type SQL, type SQLWrapper } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

export function pickSort<T extends Record<string, PgColumn>>(
  columns: T,
  input: string | undefined,
  fallback: keyof T,
): keyof T {
  return input && input in columns ? (input as keyof T) : fallback;
}

export function orderClause(col: PgColumn, order?: "asc" | "desc"): SQL {
  return order === "asc" ? asc(col) : desc(col);
}

export function ilikeAny(columns: PgColumn[], q: string | undefined): SQL | undefined {
  const term = q?.trim();
  if (!term) return undefined;
  const like = `%${term}%`;
  const parts = columns.map((c) => ilike(c, like)) as SQLWrapper[];
  return or(...parts);
}
