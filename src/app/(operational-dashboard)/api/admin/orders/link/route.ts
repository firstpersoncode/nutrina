import { NextRequest } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { customers, products } from '@/db/schema';
import { requireAdmin } from '@/app/(operational-dashboard)/lib/auth';
import {
  errorResponse,
  handle,
  ok,
} from '@/app/(operational-dashboard)/lib/http';
import { signOrderLink } from '@/app/(operational-dashboard)/lib/order-link';
import { env } from '@/app/(operational-dashboard)/lib/env';

const schema = z.object({
  productId: z.string().uuid(),
  customerId: z.string().uuid(),
});

// POST /api/admin/orders/link — generate an order link for a customer + product
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(2);
    const { productId, customerId } = schema.parse(await req.json());

    const [product] = await db
      .select({ id: products.id, code: products.code })
      .from(products)
      .where(and(eq(products.id, productId), eq(products.status, 'active')))
      .limit(1);
    if (!product) return errorResponse('Active product not found', 404);

    if (!product.code) return errorResponse('Product code not found', 404);

    const [customer] = await db
      .select({ id: customers.id, leadToken: customers.leadToken })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) return errorResponse('Customer not found', 404);

    const token = customer.leadToken;
    const orderLink = await signOrderLink(customerId, product.code!);

    const url = `${env.appUrl()}/order?token=${token}&order=${orderLink}`

    
    return ok({ order: orderLink, token, url });
  });
}
