import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import { blogWriteSchema } from "../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const [row] = await db.select().from(blogs).where(eq(blogs.id, id)).limit(1);
    if (!row) return errorResponse("Blog not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const body = blogWriteSchema.partial().parse(await req.json());
    const [row] = await db
      .update(blogs)
      .set(body)
      .where(eq(blogs.id, id))
      .returning();
    if (!row) return errorResponse("Blog not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const [row] = await db
      .delete(blogs)
      .where(eq(blogs.id, id))
      .returning({ id: blogs.id });
    if (!row) return errorResponse("Blog not found", 404);
    return noContent();
  });
}
