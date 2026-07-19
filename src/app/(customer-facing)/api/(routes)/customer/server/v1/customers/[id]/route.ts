import { handle, noStoreOk } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const customer = await HANDLER_GET(id);
    return noStoreOk({ customer });
  });
}
