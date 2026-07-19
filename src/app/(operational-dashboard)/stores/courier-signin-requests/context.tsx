"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { CourierSigninRequestRow } from "@/app/(operational-dashboard)/api/services/client.courier-signin-requests";

const store = createListStore<CourierSigninRequestRow>("CourierSigninRequest");

export const CourierSigninRequestStoreProvider = store.Provider;
export const useCourierSigninRequestStore = store.useStore;
