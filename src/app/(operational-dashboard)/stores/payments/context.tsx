"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { PaymentListRow } from "@/app/(operational-dashboard)/api/admin/payments/services/server";

const store = createListStore<PaymentListRow>("Payment");

export const PaymentStoreProvider = store.Provider;
export const usePaymentStore = store.useStore;
