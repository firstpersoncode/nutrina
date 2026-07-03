import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { buildOrderListQuery, type OrderListInput } from "../lib/order-query";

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
  input: OrderListInput,
): Promise<Paginated<OrderListRow>> {
  const plan = buildOrderListQuery(input);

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
    .where(plan.where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(orders)
    .where(plan.where);

  return paginated(rows, total, input.page, input.pageSize);
}

export { getOrderDetail } from "@/app/(operational-dashboard)/lib/orders";
