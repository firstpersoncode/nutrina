import { NextRequest } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import { pageWriteSchema } from "../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const [row] = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
    if (!row) return errorResponse("Page not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const body = pageWriteSchema.partial().parse(await req.json());

    if (body.slug) {
      const clash = await db.query.pages.findFirst({
        where: and(eq(pages.slug, body.slug), ne(pages.id, id)),
      });
      if (clash) return errorResponse("Slug already in use", 409);
    }

    const [row] = await db.update(pages).set(body).where(eq(pages.id, id)).returning();
    if (!row) return errorResponse("Page not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    await db.delete(pages).where(eq(pages.id, id));
    return noContent();
  });
}
