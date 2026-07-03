"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { OtpRequestRow } from "@/app/(operational-dashboard)/api/admin/otp-requests/services/server";

const store = createListStore<OtpRequestRow>("OtpRequest");

export const OtpRequestStoreProvider = store.Provider;
export const useOtpRequestStore = store.useStore;
