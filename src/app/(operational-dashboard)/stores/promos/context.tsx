"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { PromoRow } from "@/app/(operational-dashboard)/api/services/client.promos";

const store = createListStore<PromoRow>("Promo");

export const PromoStoreProvider = store.Provider;
export const usePromoStore = store.useStore;
