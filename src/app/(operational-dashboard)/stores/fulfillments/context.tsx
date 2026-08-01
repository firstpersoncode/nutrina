"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { FulfillmentListRow } from "@/app/(operational-dashboard)/api/admin/fulfillments/(routes)/client";

const store = createListStore<FulfillmentListRow>("Fulfillment");

export const FulfillmentStoreProvider = store.Provider;
export const useFulfillmentStore = store.useStore;
