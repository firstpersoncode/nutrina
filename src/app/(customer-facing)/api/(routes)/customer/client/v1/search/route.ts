import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { searchPublic } from "@/app/(customer-facing)/api/repositories/search";

// GET /api/customer/client/v1/search?q=... — catalog search for client-side
// fetching. The repository read underneath is Redis-cached (Layer 1).
export async function GET(req: NextRequest) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q") ?? "";
    const results = await searchPublic(q);
    return ok(results);
  });
}
