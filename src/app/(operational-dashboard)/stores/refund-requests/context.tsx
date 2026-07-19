"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { RefundRequestRow } from "@/app/(operational-dashboard)/api/services/client.refund-requests";

const store = createListStore<RefundRequestRow>("RefundRequest");

export const RefundRequestStoreProvider = store.Provider;
export const useRefundRequestStore = store.useStore;
