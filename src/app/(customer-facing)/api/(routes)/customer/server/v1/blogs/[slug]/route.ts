import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  return handle(async () => {
    const { slug } = await params;
    const blog = await HANDLER_GET(slug);
    return cachedOk({ blog }, { sMaxage: 300, swr: 600, maxAge: 60 });
  });
}
