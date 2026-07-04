"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { RefundRequestRow } from "@/app/(operational-dashboard)/api/admin/refund-requests/services/server";

const store = createListStore<RefundRequestRow>("RefundRequest");

export const RefundRequestStoreProvider = store.Provider;
export const useRefundRequestStore = store.useStore;
