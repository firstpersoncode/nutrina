import { NextRequest } from "next/server";
import { handle, ok, errorResponse } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { getOrderByInvoiceCode } from "@/app/(customer-facing)/api/repositories/orders";
import { listActivePaymentMethods } from "@/app/(customer-facing)/api/repositories/payment-methods";
import { hasOpenRefundRequest } from "@/app/(customer-facing)/api/repositories/refunds";
import { env } from "@/app/(customer-facing)/lib/env";
import { adminWaLink } from "@/app/(customer-facing)/lib/whatsapp";
import { paymentProofMessage } from "@/app/(customer-facing)/templates/pages/page-invoice/lib/whatsapp";
import { fileUrl } from "@/app/(customer-facing)/templates/pages/page-invoice/lib/file-url";

// GET /api/customer/client/v1/orders/invoice?code=xxx
// Returns the full invoice data needed to render the invoice page.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const invoiceCode = sp.get("code");
    if (!invoiceCode) return errorResponse("Missing invoice code", 400);

    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const order = await getOrderByInvoiceCode(invoiceCode);
    if (!order || order.customerId !== customerId) {
      return errorResponse("Order not found", 404);
    }

    const payment =
      order.payments.find((p) => p.code === invoiceCode) ?? order.payments[0];

    const [methods, openRequestRes] = await Promise.all([
      listActivePaymentMethods(),
      hasOpenRefundRequest(order.id),
    ]);

    const activeRefund = order.refunds.find((r) =>
      ["requested", "refunded", "finished"].includes(r.status),
    );
    const isPaid = payment?.status === "paid" || payment?.status === "finished";
    const openRequest = isPaid && !activeRefund && openRequestRes;
    const canRefund = isPaid && !activeRefund && !openRequest;

    const proofWaLink = payment?.code
      ? adminWaLink(env.adminWhatsapp(), paymentProofMessage(payment.code, payment.total))
      : undefined;

    return ok({
      order,
      payment,
      methods: methods.map((m) => ({
        id: m.id,
        bankName: m.bankName,
        accountName: m.accountName,
        accountNumber: m.accountNumber,
        note: m.note,
      })),
      activeRefund: activeRefund
        ? { status: activeRefund.status }
        : null,
      isPaid,
      openRequest,
      canRefund,
      proofWaLink,
      fulfillments: order.fulfillments.map((f: { paymentProofs: { id: string; fileName: string | null; objectKey: string | null; url: string | null }[] }) => ({
        paymentProofs: f.paymentProofs.map((pp) => ({
          id: pp.id,
          fileName: pp.fileName,
          src: fileUrl(pp.objectKey ?? pp.url),
        })),
      })),
      receipts: order.receipts.map((rc: { refundProofs: { id: string; fileName: string | null; objectKey: string | null; url: string | null }[] }) => ({
        refundProofs: rc.refundProofs.map((pp) => ({
          id: pp.id,
          fileName: pp.fileName,
          src: fileUrl(pp.objectKey ?? pp.url),
        })),
      })),
    });
  });
}
