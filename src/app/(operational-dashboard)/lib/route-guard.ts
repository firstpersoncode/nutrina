import type { NextRequest, NextResponse } from "next/server";
import { requireAdmin, type SessionPayload } from "@/app/(operational-dashboard)/lib/auth";
import { handle } from "@/app/(operational-dashboard)/lib/http";

/**
 * Higher-order guard for admin API routes (replaces shared middleware).
 * Runs requireAdmin(minLevel) inside the error `handle()` wrapper, then calls
 * the inner handler with the resolved admin session.
 *
 *   export const POST = withAdmin(2, async ({ req, admin }) => { ... });
 */
export function withAdmin<Ctx = unknown>(
  minLevel: number,
  fn: (args: { req: NextRequest; ctx: Ctx; admin: SessionPayload }) => Promise<NextResponse>,
) {
  return (req: NextRequest, ctx: Ctx): Promise<NextResponse> =>
    handle(async () => {
      const admin = await requireAdmin(minLevel);
      return fn({ req, ctx, admin });
    });
}
