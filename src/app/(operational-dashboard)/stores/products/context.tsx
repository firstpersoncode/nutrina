"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/(routes)/client";

const store = createListStore<ProductRow>("Product");

export const ProductStoreProvider = store.Provider;
export const useProductStore = store.useStore;
