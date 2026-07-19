import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listBlogs, createBlog } from "@/app/(operational-dashboard)/api/repositories/blogs";
import { blogWriteSchema } from "./lib/schema";
import { blogCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/client/v1/blogs — level 0
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listBlogs({
      ...params,
      filters: {
        status: searchParams.get("status") ?? undefined,
        label: searchParams.get("label") ?? undefined,
      },
    });
    return ok(result);
  });
}

// POST /api/admin/client/v1/blogs — create blog
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const body = blogWriteSchema.parse(await req.json());
    const row = await createBlog({ ...body, code: blogCode() });
    return created(row);
  });
}
