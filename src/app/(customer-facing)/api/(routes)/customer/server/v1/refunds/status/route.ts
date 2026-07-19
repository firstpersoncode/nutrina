import { noStoreOk, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const orderId = sp.get("orderId");
    if (!orderId) return errorResponse("Missing orderId", 400);

    try {
      const hasOpen = await HANDLER_GET(orderId);
      return noStoreOk({ hasOpenRefundRequest: hasOpen });
    } catch {
      return errorResponse("Not authenticated", 401);
    }
  });
}
