"use client";

import { createListStore } from "@/app/(operational-dashboard)/lib/list-store";
import type { BlogRow } from "@/app/(operational-dashboard)/api/admin/blogs/services/server";

const store = createListStore<BlogRow>("Blog");

export const BlogStoreProvider = store.Provider;
export const useBlogStore = store.useStore;
