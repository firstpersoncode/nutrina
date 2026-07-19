"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { ReceiptListRow } from "@/app/(operational-dashboard)/api/services/client.receipts";

const store = createListStore<ReceiptListRow>("Receipt");

export const ReceiptStoreProvider = store.Provider;
export const useReceiptStore = store.useStore;
