import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/blogs/:id/publish — publish (or unpublish with ?unpublish=1)
export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const { id } = await params;
    const unpublish = new URL(req.url).searchParams.get("unpublish") === "1";

    const [row] = await db
      .update(blogs)
      .set(
        unpublish
          ? { status: "draft", publishedAt: null, publishedBy: null }
          : { status: "published", publishedAt: new Date(), publishedBy: admin.sub },
      )
      .where(eq(blogs.id, id))
      .returning();

    if (!row) return errorResponse("Blog not found", 404);
    return ok(row);
  });
}
