import "server-only";
import { and, count, eq, ilike, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, products } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { buildOrderListQuery, type OrderListInput } from "./order-query";

export interface OrderListRow {
  id: string;
  code: string | null;
  status: string;
  total: number;
  createdAt: Date;
  startsAt: Date | null;
  endsAt: Date | null;
  customerName: string;
  customerEmail: string;
}

export async function listOrders(
  input: OrderListInput & { q?: string },
): Promise<Paginated<OrderListRow>> {
  const plan = buildOrderListQuery(input);

  // Search across order code + customer name/email.
  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
        ilike(customers.email, `%${term}%`),
      )
    : undefined;
  const where = and(...([plan.where, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: orders.id,
      code: orders.code,
      status: orders.status,
      total: orders.total,
      createdAt: orders.createdAt,
      startsAt: orders.startsAt,
      endsAt: orders.endsAt,
      customerName: customers.name,
      customerEmail: customers.email,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getOrderDetail(code: string) {
  return db.query.orders.findFirst({
    where: eq(orders.code, code),
    with: {
      customer: { with: { addresses: true } },
      promo: true,
      items: { with: { product: true } },
      deliveries: { with: { courier: true } },
      payments: true,
      refunds: true,
      fulfillments: { with: { paymentProofs: true } },
      receipts: { with: { refundProofs: true } },
    },
  });
}

export type OrderDetail = Awaited<ReturnType<typeof getOrderDetail>>;

export async function cancelOrder(code: string, cancelledBy: string) {
  const [row] = await db
    .update(orders)
    .set({
      status: "cancelled",
      cancelledAt: new Date(),
      cancelledBy,
    })
    .where(and(eq(orders.code, code), ne(orders.status, "cancelled")))
    .returning();
  return row ?? null;
}

export interface OrderLinkProduct {
  id: string;
  code: string;
}

export async function findActiveProductForLink(productId: string): Promise<OrderLinkProduct | null> {
  const [row] = await db
    .select({ id: products.id, code: products.code })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.status, "active")))
    .limit(1);
  return row?.code ? { id: row.id, code: row.code } : null;
}

export async function findCustomerLeadToken(customerId: string): Promise<string | null> {
  const [row] = await db
    .select({ leadToken: customers.leadToken })
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  return row?.leadToken ?? null;
}
