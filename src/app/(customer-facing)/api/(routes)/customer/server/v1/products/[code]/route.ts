import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  return handle(async () => {
    const { code } = await params;
    const product = await HANDLER_GET(code);
    return cachedOk({ product }, { sMaxage: 300, swr: 600, maxAge: 60 });
  });
}
