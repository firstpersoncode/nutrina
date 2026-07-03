"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { CourierRow } from "@/app/(operational-dashboard)/api/admin/couriers/services/server";

const store = createListStore<CourierRow>("Courier");

export const CourierStoreProvider = store.Provider;
export const useCourierStore = store.useStore;
