import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/pages/:id/publish — toggle publish (?unpublish=1 reverses)
export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const { id } = await params;
    const unpublish = new URL(req.url).searchParams.get("unpublish");

    const [row] = await db
      .update(pages)
      .set(
        unpublish
          ? { status: "draft", publishedAt: null, publishedBy: null }
          : { status: "published", publishedAt: new Date(), publishedBy: admin.sub },
      )
      .where(eq(pages.id, id))
      .returning();

    if (!row) return errorResponse("Page not found", 404);
    return ok(row);
  });
}
