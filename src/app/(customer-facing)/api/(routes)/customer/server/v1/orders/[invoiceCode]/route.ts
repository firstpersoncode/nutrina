import { noStoreOk, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ invoiceCode: string }> },
) {
  return handle(async () => {
    const { invoiceCode } = await params;
    try {
      const order = await HANDLER_GET(invoiceCode);
      if (!order) return errorResponse("Order not found", 404);
      return noStoreOk({ order });
    } catch {
      return errorResponse("Not authenticated", 401);
    }
  });
}
