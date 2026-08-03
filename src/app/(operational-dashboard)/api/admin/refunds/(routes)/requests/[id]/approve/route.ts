import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { approveCustomerRefundRequest } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refund-requests";
import { whatsappLink, otpMessage } from "@/app/(operational-dashboard)/lib/otp";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/requests/:id/approve — generate code, return WA link
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const result = await approveCustomerRefundRequest({ requestId: id, adminId: admin.sub });
    if (!result) return errorResponse("Request not found or already handled", 409);

    return ok({
      phone: result.phone,
      code: result.code,
      message: otpMessage(result.code),
      waLink: whatsappLink(result.phone, result.code),
    });
  });
}
