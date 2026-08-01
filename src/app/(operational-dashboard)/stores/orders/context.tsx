"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { OrderListRow } from "@/app/(operational-dashboard)/api/admin/orders/(routes)/client";

const store = createListStore<OrderListRow>("Order");

export const OrderStoreProvider = store.Provider;
export const useOrderStore = store.useStore;
