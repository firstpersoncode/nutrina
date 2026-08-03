import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  getProductByCode,
  updateProductByCode,
  countActiveOrderRefs,
  deleteProductById,
} from "@/app/(operational-dashboard)/api/admin/products/repositories/products";
import { productWriteSchema } from "../../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

// [id] path segment carries the product CODE (never the uuid).
export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id: code } = await params;
    const row = await getProductByCode(code);
    if (!row) return errorResponse("Product not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id: code } = await params;
    const body = productWriteSchema.partial().parse(await req.json());
    const row = await updateProductByCode(code, body);
    if (!row) return errorResponse("Product not found", 404);
    return ok(row);
  });
}

// Cannot delete if referenced by any active/pending order.
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9);
    const { id: code } = await params;

    const product = await getProductByCode(code);
    if (!product) return errorResponse("Product not found", 404);

    const activeRefs = await countActiveOrderRefs(product.id);
    if (activeRefs > 0) {
      return errorResponse("Cannot delete: product is part of active orders", 409);
    }

    await deleteProductById(product.id);
    return noContent();
  });
}
