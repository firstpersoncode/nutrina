import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/app/(operational-dashboard)/lib/auth";

export interface CurrentAdmin {
  id: string;
  name?: string;
  accessLevel: number;
}

/** Read the current admin from the session (SSR). Null if not signed in. */
export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  const s = await getSession();
  if (!s || s.role !== "admin") return null;
  return { id: s.sub, name: s.name, accessLevel: s.accessLevel ?? 0 };
}

/**
 * Guard for protected server components. Redirects to sign-in if not
 * authenticated, or to the access-error page if the level is insufficient.
 */
export async function requireAdminPage(
  minLevel: number,
  currentPath: string,
): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect(`/admin/sign-in?redirect=${encodeURIComponent(currentPath)}`);
  }
  if (admin.accessLevel < minLevel) {
    redirect("/admin/access-denied");
  }
  return admin;
}
