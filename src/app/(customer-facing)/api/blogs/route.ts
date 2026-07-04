import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { blogCode } from "@/app/(customer-facing)/lib/code";

const schema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  content: z.string().optional(),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
});

// POST /api/blogs — customer submits a blog (draft, pending admin publish)
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) {
      return errorResponse("Please save your info / sign in first", 401);
    }
    const body = schema.parse(await req.json());
    const [row] = await db
      .insert(blogs)
      .values({ ...body, code: blogCode(), status: "draft", createdBy: customerId })
      .returning({ id: blogs.id });
    return created({ id: row.id });
  });
}
