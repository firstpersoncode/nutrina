"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { PageRow } from "@/app/(operational-dashboard)/api/admin/pages/services/server";

const store = createListStore<PageRow>("Page");

export const PageStoreProvider = store.Provider;
export const usePageStore = store.useStore;
