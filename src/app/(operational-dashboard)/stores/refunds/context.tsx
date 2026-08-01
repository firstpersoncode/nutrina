"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { RefundListRow } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/client";

const store = createListStore<RefundListRow>("Refund");

export const RefundStoreProvider = store.Provider;
export const useRefundStore = store.useStore;
