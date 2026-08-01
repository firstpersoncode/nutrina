"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";

const store = createListStore<PromoRow>("Promo");

export const PromoStoreProvider = store.Provider;
export const usePromoStore = store.useStore;
