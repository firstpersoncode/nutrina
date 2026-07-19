"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { DeliveryListRow } from "@/app/(operational-dashboard)/api/services/client.deliveries";

const store = createListStore<DeliveryListRow>("Delivery");

export const DeliveryStoreProvider = store.Provider;
export const useDeliveryStore = store.useStore;
