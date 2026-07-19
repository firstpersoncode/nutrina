import { ok, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(_req: Request) {
  return handle(async () => {
    const pages = await HANDLER_GET();
    return ok({ pages });
  });
}
