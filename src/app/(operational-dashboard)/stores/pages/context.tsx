"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { PageRow } from "@/app/(operational-dashboard)/api/admin/pages/(routes)/client";

const store = createListStore<PageRow>("Page");

export const PageStoreProvider = store.Provider;
export const usePageStore = store.useStore;
