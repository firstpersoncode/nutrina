import { ok, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const result = await HANDLER_GET({
      page: Number(sp.get("page")),
      pageSize: Number(sp.get("pageSize")),
      label: sp.get("label") ?? undefined,
    });
    return ok(result);
  });
}
