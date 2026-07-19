import { ok, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q") ?? "";
    const results = await HANDLER_GET(q);
    return ok(results);
  });
}
