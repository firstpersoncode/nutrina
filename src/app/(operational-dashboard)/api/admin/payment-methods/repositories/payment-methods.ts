import "server-only";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configs, CONFIG_KEYS, type PaymentMethodItem } from "@/db/schema";

export type PaymentMethodRow = PaymentMethodItem;

function sortMethods(items: PaymentMethodItem[]): PaymentMethodItem[] {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
  });
}

async function readList(): Promise<PaymentMethodItem[]> {
  const [row] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.paymentMethods))
    .limit(1);
  return (row?.value as PaymentMethodItem[] | undefined) ?? [];
}

export async function listPaymentMethods(): Promise<PaymentMethodRow[]> {
  return sortMethods(await readList());
}

export async function createPaymentMethod(input: {
  bankName: string;
  accountName: string;
  accountNumber: string;
  note?: string;
  isActive: boolean;
  sortOrder: number;
}): Promise<PaymentMethodRow> {
  const item: PaymentMethodItem = {
    id: randomUUID(),
    bankName: input.bankName,
    accountName: input.accountName,
    accountNumber: input.accountNumber,
    note: input.note ?? null,
    isActive: input.isActive,
    sortOrder: input.sortOrder,
    createdAt: new Date().toISOString(),
  };

  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(configs)
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods))
      .for("update");
    const list = (row?.value as PaymentMethodItem[] | undefined) ?? [];
    const next = [...list, item];

    if (row) {
      await tx
        .update(configs)
        .set({ value: next, updatedAt: new Date() })
        .where(eq(configs.key, CONFIG_KEYS.paymentMethods));
    } else {
      await tx.insert(configs).values({ key: CONFIG_KEYS.paymentMethods, value: next });
    }
  });

  return item;
}

export async function updatePaymentMethod(
  id: string,
  body: Partial<
    Pick<
      PaymentMethodRow,
      "bankName" | "accountName" | "accountNumber" | "note" | "isActive" | "sortOrder"
    >
  >,
): Promise<PaymentMethodRow | undefined> {
  let updated: PaymentMethodItem | undefined;

  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(configs)
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods))
      .for("update");
    const list = (row?.value as PaymentMethodItem[] | undefined) ?? [];
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return;

    updated = { ...list[idx], ...body };
    const next = [...list];
    next[idx] = updated;

    await tx
      .update(configs)
      .set({ value: next, updatedAt: new Date() })
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods));
  });

  return updated;
}

export async function deletePaymentMethod(
  id: string,
): Promise<{ id: string } | undefined> {
  let deleted: { id: string } | undefined;

  await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(configs)
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods))
      .for("update");
    const list = (row?.value as PaymentMethodItem[] | undefined) ?? [];
    if (!list.some((m) => m.id === id)) return;

    deleted = { id };
    const next = list.filter((m) => m.id !== id);

    await tx
      .update(configs)
      .set({ value: next, updatedAt: new Date() })
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods));
  });

  return deleted;
}
