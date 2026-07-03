import type { NextRequest, NextResponse } from "next/server";
import { requireCourier, type SessionPayload } from "@/app/(delivery-dashboard)/lib/auth";
import { handle } from "@/app/(delivery-dashboard)/lib/http";

/**
 * Higher-order guard for courier API routes (replaces shared middleware).
 * Runs requireCourier() inside the error `handle()` wrapper, then calls the
 * inner handler with the resolved courier session.
 *
 *   export const GET = withCourier(async ({ courier }) => { ... });
 */
export function withCourier<Ctx = unknown>(
  fn: (args: { req: NextRequest; ctx: Ctx; courier: SessionPayload }) => Promise<NextResponse>,
) {
  return (req: NextRequest, ctx: Ctx): Promise<NextResponse> =>
    handle(async () => {
      const courier = await requireCourier();
      return fn({ req, ctx, courier });
    });
}
