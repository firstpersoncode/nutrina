import { handle, noStoreOk } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  return handle(async () => {
    const { token } = await params;
    const customer = await HANDLER_GET(token);
    return noStoreOk({ customer });
  });
}
