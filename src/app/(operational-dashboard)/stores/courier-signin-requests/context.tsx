"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { CourierSigninRequestRow } from "@/app/(operational-dashboard)/api/admin/courier-signin-requests/services/server";

const store = createListStore<CourierSigninRequestRow>("CourierSigninRequest");

export const CourierSigninRequestStoreProvider = store.Provider;
export const useCourierSigninRequestStore = store.useStore;
