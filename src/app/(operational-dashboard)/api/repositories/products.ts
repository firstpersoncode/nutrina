import "server-only";
import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildProductListQuery,
  type ProductListInput,
} from "./product-query";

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

export async function getProductByCode(code: string): Promise<ProductRow | null> {
  const [row] = await db
    .select()
    .from(products)
    .where(eq(products.code, code))
    .limit(1);
  return row ?? null;
}

export async function createProduct(
  values: typeof products.$inferInsert,
): Promise<ProductRow> {
  const [row] = await db.insert(products).values(values).returning();
  return row;
}

export async function updateProductByCode(
  code: string,
  body: Partial<typeof products.$inferInsert>,
): Promise<ProductRow | null> {
  const [row] = await db
    .update(products)
    .set(body)
    .where(eq(products.code, code))
    .returning();
  return row ?? null;
}

export async function countActiveOrderRefs(productId: string): Promise<number> {
  const [{ value }] = await db
    .select({ value: count() })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(
      and(
        eq(orderItems.productId, productId),
        inArray(orders.status, ["pending", "active"]),
      ),
    );
  return value;
}

export async function deleteProductById(id: string): Promise<void> {
  await db.delete(products).where(eq(products.id, id));
}
