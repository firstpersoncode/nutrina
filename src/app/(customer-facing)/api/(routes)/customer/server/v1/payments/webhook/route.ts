import { NextRequest } from "next/server";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { HANDLER_POST } from "./handler";

export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = (await req.json()) as Parameters<typeof HANDLER_POST>[0];
    const valid = await HANDLER_POST(body);
    if (!valid) return errorResponse("Invalid signature", 403);
    return ok({ received: true });
  });
}
