import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildCustomerListQuery,
  type CustomerListInput,
} from "./customer-query";

export type CustomerRow = typeof customers.$inferSelect;

/**
 * SSR read for the customer table. Called by the server component; auth is
 * enforced at the page layer (requireAdminPage) before this runs.
 */
export async function listCustomers(
  input: CustomerListInput,
): Promise<Paginated<CustomerRow>> {
  const plan = buildCustomerListQuery(input);

  const rows = await db
    .select()
    .from(customers)
    .where(plan.where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(customers)
    .where(plan.where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getCustomer(id: string) {
  return db.query.customers.findFirst({
    where: eq(customers.id, id),
    with: { addresses: true },
  });
}

export async function createCustomer(input: {
  name: string;
  email: string;
  phone: string;
  createdBy: string;
}): Promise<CustomerRow> {
  const [row] = await db
    .insert(customers)
    .values(input)
    .returning();
  return row;
}

export async function updateCustomer(
  id: string,
  body: Partial<Pick<CustomerRow, "name" | "email" | "phone">>,
): Promise<CustomerRow | undefined> {
  const [row] = await db
    .update(customers)
    .set(body)
    .where(eq(customers.id, id))
    .returning();
  return row;
}

export async function deleteCustomer(
  id: string,
): Promise<{ id: string } | undefined> {
  const [row] = await db
    .delete(customers)
    .where(eq(customers.id, id))
    .returning({ id: customers.id });
  return row;
}

export async function createLeadCustomer(input: {
  name: string;
  email: string;
  phone: string;
  createdBy: string;
}): Promise<{ id: string; leadToken: string | null }> {
  const [row] = await db
    .insert(customers)
    .values(input)
    .returning({ id: customers.id, leadToken: customers.leadToken });
  return row;
}
