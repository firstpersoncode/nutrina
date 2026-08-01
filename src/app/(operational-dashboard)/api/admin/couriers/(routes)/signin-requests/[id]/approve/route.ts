import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { approveCourierSigninRequest } from "@/app/(operational-dashboard)/api/admin/couriers/repositories/courier-signin-requests";
import { whatsappLink, otpMessage } from "@/app/(operational-dashboard)/lib/otp";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/couriers/signin-requests/:id/approve — generate code, WA link
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(1);
    const { id } = await params;

    const result = await approveCourierSigninRequest({ requestId: id, adminId: admin.sub });
    if (!result) return errorResponse("Request not found or already handled", 409);

    return ok({
      phone: result.phone,
      code: result.code,
      message: otpMessage(result.code),
      waLink: whatsappLink(result.phone, result.code),
    });
  });
}
