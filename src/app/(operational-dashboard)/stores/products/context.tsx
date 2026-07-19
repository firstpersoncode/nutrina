"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { ProductRow } from "@/app/(operational-dashboard)/api/services/client.products";

const store = createListStore<ProductRow>("Product");

export const ProductStoreProvider = store.Provider;
export const useProductStore = store.useStore;
