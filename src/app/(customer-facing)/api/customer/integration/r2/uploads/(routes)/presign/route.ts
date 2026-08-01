import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { buildKey, presignUpload } from "../../lib/storage";

const schema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
});

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

// POST /api/customer/integration/r2/uploads/presign — public presigned PUT url for
// direct-to-R2 upload of dynamic-form 'file' fields. FE uploads the file
// itself, then sends the public url back with the form submission.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = schema.parse(await req.json());
    if (!ALLOWED.includes(body.contentType)) {
      return errorResponse("Unsupported file type", 415);
    }
    const key = buildKey("form-uploads", body.fileName);
    const { uploadUrl, publicUrl } = await presignUpload(key, body.contentType);
    return ok({ uploadUrl, publicUrl, key });
  });
}
