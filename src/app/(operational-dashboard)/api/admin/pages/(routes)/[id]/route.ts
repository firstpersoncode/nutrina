import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  getPage,
  findPageBySlugExcluding,
  updatePage,
  deletePage,
} from "@/app/(operational-dashboard)/api/admin/pages/repositories/pages";
import { pageWriteSchema } from "../../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const row = await getPage(id);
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
      const clash = await findPageBySlugExcluding(body.slug, id);
      if (clash) return errorResponse("Slug already in use", 409);
    }

    const row = await updatePage(id, body);
    if (!row) return errorResponse("Page not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    await deletePage(id);
    return noContent();
  });
}
