import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { buildKey, uploadBuffer } from "@/app/(operational-dashboard)/lib/storage";

const MAX_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// POST /api/admin/uploads (multipart) — server-side upload to R2/S3.
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);

    const form = await req.formData();
    const file = form.get("file");
    const folder = (form.get("folder") as string) || "uploads";

    if (!(file instanceof File)) {
      return errorResponse("file field required", 422);
    }
    if (!ALLOWED.includes(file.type)) {
      return errorResponse("unsupported file type", 415);
    }
    if (file.size > MAX_BYTES) {
      return errorResponse("file too large (max 10MB)", 413);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const key = buildKey(folder, file.name);
    const url = await uploadBuffer(key, buffer, file.type);

    return ok({ url, key });
  });
}
