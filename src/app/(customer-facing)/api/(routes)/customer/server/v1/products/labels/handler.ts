import { getActiveProductLabels } from '@/app/(customer-facing)/api/repositories/products';

export async function HANDLER_GET() {
  return getActiveProductLabels();
}