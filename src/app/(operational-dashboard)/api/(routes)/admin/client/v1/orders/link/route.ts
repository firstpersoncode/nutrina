import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/app/(operational-dashboard)/lib/auth';
import {
  errorResponse,
  handle,
  ok,
} from '@/app/(operational-dashboard)/lib/http';
import { signOrderLink } from './lib/order-link';
import { resolveAppUrl } from '@/app/(operational-dashboard)/lib/env';
import { findActiveProductForLink } from '@/app/(operational-dashboard)/api/repositories/orders';

const schema = z.object({
  productId: z.string().uuid(),
  customerId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(2);
    const { productId, customerId } = schema.parse(await req.json());

    const product = await findActiveProductForLink(productId);
    if (!product) return errorResponse('Active product not found', 404);

    const orderLink = await signOrderLink(product.code);

    const url = `${resolveAppUrl(req)}/f/order?order=${orderLink}`;

    return ok({ order: orderLink, url });
  });
}
