import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, noStoreOk } from "@/app/(customer-facing)/lib/http";
import { getPageBySlug } from "@/app/(customer-facing)/api/services/server.pages";
import { getFeatureBySlug } from "@/app/(customer-facing)/api/services/server.features";
import { resolveSheetTitle, appendRow } from "../lib/google-sheets";
import type { FormConfig, FormFieldSpec } from "@/db/schema";

const schema = z.object({
  entityType: z.enum(["page", "feature"]),
  slug: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
});

function validateData(fields: FormFieldSpec[], data: Record<string, unknown>): string | null {
  for (const f of fields) {
    const v = data[f.key];
    const empty = v === undefined || v === null || v === "";
    if (f.required && empty) return `${f.label} is required`;
    if (empty) continue;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) {
      return `${f.label} must be a valid email`;
    }
    if (f.type === "number" && Number.isNaN(Number(v))) {
      return `${f.label} must be a number`;
    }
    if (f.type === "select" && f.options && !f.options.includes(String(v))) {
      return `${f.label} has an invalid option`;
    }
  }
  return null;
}

// POST /api/customer/server/v1/forms/submit — validate a dynamic-form
// submission against the entity's live formConfig (never the client's copy)
// and append a row to the connected Google Sheet tab.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { entityType, slug, data } = schema.parse(await req.json());

    const entity =
      entityType === "page" ? await getPageBySlug(slug) : await getFeatureBySlug(slug);
    if (!entity) return errorResponse("Not found", 404);

    const formConfig = entity.formConfig as FormConfig;
    if (!formConfig?.visible || !formConfig.fields.length) {
      return errorResponse("Form is not available", 404);
    }
    if (!formConfig.spreadsheetId || !formConfig.gid) {
      return errorResponse("Form is not connected to a sheet", 422);
    }

    const validationError = validateData(formConfig.fields, data);
    if (validationError) return errorResponse(validationError, 422);

    try {
      const sheetTitle = await resolveSheetTitle(formConfig.spreadsheetId, formConfig.gid);
      const values = formConfig.fields.map((f) => data[f.key] ?? "");
      await appendRow(formConfig.spreadsheetId, sheetTitle, values);
    } catch (err) {
      return errorResponse(
        err instanceof Error ? err.message : "Could not submit — please try again",
        502,
      );
    }

    return noStoreOk({ ok: true });
  });
}
