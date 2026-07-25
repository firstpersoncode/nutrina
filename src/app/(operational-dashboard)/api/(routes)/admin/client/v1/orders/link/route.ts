import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/app/(operational-dashboard)/lib/auth';
import {
  errorResponse,
  handle,
  ok,
} from '@/app/(operational-dashboard)/lib/http';
import { signOrderLink } from './lib/order-link';
import { env } from '@/app/(operational-dashboard)/lib/env';
import { findActiveProductForLink, findCustomerLeadToken } from '@/app/(operational-dashboard)/api/repositories/orders';

const schema = z.object({
  productId: z.string().uuid(),
  customerId: z.string().uuid(),
});

// POST /api/admin/client/v1/orders/link — generate an order link for a customer + product
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(2);
    const { productId, customerId } = schema.parse(await req.json());

    const product = await findActiveProductForLink(productId);
    if (!product) return errorResponse('Active product not found', 404);

    const token = await findCustomerLeadToken(customerId);
    if (!token) return errorResponse('Customer not found', 404);

    const orderLink = await signOrderLink(customerId, product.code);

    const url = `${env.appUrl()}/f/order?token=${token}&order=${orderLink}`

    return ok({ order: orderLink, token, url });
  });
}
