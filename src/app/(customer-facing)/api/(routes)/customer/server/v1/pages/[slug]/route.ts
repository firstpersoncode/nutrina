import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  return handle(async () => {
    const { slug } = await params;
    const page = await HANDLER_GET(slug);
    return cachedOk({ page }, { sMaxage: 600, swr: 1800, maxAge: 60 });
  });
}
