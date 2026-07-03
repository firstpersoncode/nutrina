"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/services/server";

const store = createListStore<ProductRow>("Product");

export const ProductStoreProvider = store.Provider;
export const useProductStore = store.useStore;
