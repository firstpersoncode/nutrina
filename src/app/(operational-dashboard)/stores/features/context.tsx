"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { FeatureRow } from "@/app/(operational-dashboard)/api/services/client.features";

const store = createListStore<FeatureRow>("Feature");

export const FeatureStoreProvider = store.Provider;
export const useFeatureStore = store.useStore;
