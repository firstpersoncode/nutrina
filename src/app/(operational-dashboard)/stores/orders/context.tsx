"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { OrderListRow } from "@/app/(operational-dashboard)/api/admin/orders/services/server";

const store = createListStore<OrderListRow>("Order");

export const OrderStoreProvider = store.Provider;
export const useOrderStore = store.useStore;
