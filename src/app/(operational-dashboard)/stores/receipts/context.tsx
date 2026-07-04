"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { ReceiptListRow } from "@/app/(operational-dashboard)/api/admin/receipts/services/server";

const store = createListStore<ReceiptListRow>("Receipt");

export const ReceiptStoreProvider = store.Provider;
export const useReceiptStore = store.useStore;
