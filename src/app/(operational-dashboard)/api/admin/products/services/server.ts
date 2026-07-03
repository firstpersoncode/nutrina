import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildProductListQuery,
  type ProductListInput,
} from "../lib/product-query";

export type ProductRow = typeof products.$inferSelect;

export async function listProducts(
  input: ProductListInput,
): Promise<Paginated<ProductRow>> {
  const plan = buildProductListQuery(input);
  const rows = await db
    .select()
    .from(products)
    .where(plan.where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(products)
    .where(plan.where);
  return paginated(rows, total, input.page, input.pageSize);
}

export async function getProduct(id: string) {
  const [row] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return row ?? null;
}
