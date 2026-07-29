import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getAdminConfig, updateAdminConfig } from "@/app/(operational-dashboard)/api/repositories/admin-config";
import { adminConfigWriteSchema } from "./lib/schema";

// GET /api/admin/client/v1/admin-config — level 3 (secret credentials, not a
// delete op, gated like other sensitive settings e.g. payment-methods).
// Never echoes the raw private key back — only whether one is set.
export async function GET() {
  return handle(async () => {
    await requireAdmin(3);
    const row = await getAdminConfig();
    return ok({
      googleSheetsClientEmail: row.googleSheetsClientEmail,
      googleSheetsPrivateKeySet: Boolean(row.googleSheetsPrivateKey),
      contactWhatsapp: row.contactWhatsapp,
      updatedAt: row.updatedAt,
    });
  });
}

// PATCH /api/admin/client/v1/admin-config — update credentials/contact info.
// Omit googleSheetsPrivateKey to leave the stored key unchanged.
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(3);
    const body = adminConfigWriteSchema.parse(await req.json());
    const row = await updateAdminConfig(body);
    return ok({
      googleSheetsClientEmail: row.googleSheetsClientEmail,
      googleSheetsPrivateKeySet: Boolean(row.googleSheetsPrivateKey),
      contactWhatsapp: row.contactWhatsapp,
      updatedAt: row.updatedAt,
    });
  });
}
