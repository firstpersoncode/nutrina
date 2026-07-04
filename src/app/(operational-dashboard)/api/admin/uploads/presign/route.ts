import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { buildKey, presignUpload } from "@/app/(operational-dashboard)/lib/storage";

const schema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  folder: z.string().optional(),
});

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// POST /api/admin/uploads/presign — return a presigned PUT url for direct-to-R2
// upload. FE uploads the file itself, then sends the public url back.
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const body = schema.parse(await req.json());
    if (!ALLOWED.includes(body.contentType)) {
      return errorResponse("Unsupported file type", 415);
    }
    const key = buildKey(body.folder ?? "uploads", body.fileName);
    const { uploadUrl, publicUrl } = await presignUpload(key, body.contentType);
    return ok({ uploadUrl, publicUrl, key });
  });
}
