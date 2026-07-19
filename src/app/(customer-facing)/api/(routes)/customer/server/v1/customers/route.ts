import { noStoreOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET() {
  return handle(async () => {
    const customer = await HANDLER_GET();
    return noStoreOk({ customer });
  });
}
