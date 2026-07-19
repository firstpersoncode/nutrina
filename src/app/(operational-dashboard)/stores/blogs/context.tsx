"use client";

import { createListStore } from "@/app/(operational-dashboard)/stores/list-store";
import type { BlogRow } from "@/app/(operational-dashboard)/api/services/client.blogs";

const store = createListStore<BlogRow>("Blog");

export const BlogStoreProvider = store.Provider;
export const useBlogStore = store.useStore;
