"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { FulfillmentListRow } from "@/app/(operational-dashboard)/api/admin/fulfillments/services/server";

const store = createListStore<FulfillmentListRow>("Fulfillment");

export const FulfillmentStoreProvider = store.Provider;
export const useFulfillmentStore = store.useStore;
