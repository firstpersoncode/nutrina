import { HANDLER_GET } from './handler';
import { handle, noStoreOk } from '@/app/(customer-facing)/lib/http';

export async function GET(req: Request) {
  return handle(async () => {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');
    const next = url.searchParams.get('next');

    const redirectPath = await HANDLER_GET({
      token: token!,
      next: next!,
    });

    return noStoreOk({ redirectPath });
  });
}
