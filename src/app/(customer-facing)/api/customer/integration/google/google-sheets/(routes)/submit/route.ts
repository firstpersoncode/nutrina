import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, noStoreOk } from "@/app/(customer-facing)/lib/http";
import { getPageBySlug } from "@/app/(customer-facing)/api/customer/pages/server";
import { getFeatureBySlug } from "@/app/(customer-facing)/api/customer/features/server";
import { getBlogBySlug } from "@/app/(customer-facing)/api/customer/blogs/server";
import { getPromoByCode } from "@/app/(customer-facing)/api/customer/promos/server";
import { getProductByCode } from "@/app/(customer-facing)/api/customer/products/server";
import { resolveSheetTitle, readHeaderRow, mergeHeaderRow, writeHeaderRow, appendRow } from "@/app/(customer-facing)/api/customer/integration/google/google-sheets/lib/google-sheets";
import { formatLocationValue, type LocationFieldValue } from "@/app/(customer-facing)/lib/format";
import type { FormConfig, FormFieldSpec } from "@/db/schema";

const schema = z.object({
  entityType: z.enum(["page", "feature", "blog", "promo", "product"]),
  // slug for page/feature/blog, code for promo/product — same opaque identifier.
  slug: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
});

const entityLookup = {
  page: getPageBySlug,
  feature: getFeatureBySlug,
  blog: getBlogBySlug,
  promo: getPromoByCode,
  product: getProductByCode,
} as const;

function isLocationEmpty(v: unknown): boolean {
  const loc = v as { lat?: unknown; lng?: unknown } | null | undefined;
  return typeof loc?.lat !== "number" || typeof loc?.lng !== "number";
}

function validateData(fields: FormFieldSpec[], data: Record<string, unknown>): string | null {
  for (const f of fields) {
    const v = data[f.key];
    const empty = f.type === "location" ? isLocationEmpty(v) : v === undefined || v === null || v === "";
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

/** Sheet cells are plain strings — a 'location' field's {lat,lng,province,
 * city,address} object collapses into one combined column value. */
function toSheetValue(field: FormFieldSpec, data: Record<string, unknown>): unknown {
  const v = data[field.key];
  if (field.type === "location") return formatLocationValue(v as LocationFieldValue | null | undefined);
  return v ?? "";
}

// POST /api/customer/integration/google/google-sheets/submit — validate a dynamic-form
// submission against the entity's live formConfig (never the client's copy)
// and append a row to the connected Google Sheet tab.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { entityType, slug, data } = schema.parse(await req.json());

    const entity = await entityLookup[entityType](slug);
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

      // Place each field's value at its EXISTING header column (matched by
      // label) rather than by current field-array position — so reordering
      // or removing fields in the builder never misaligns/overwrites a
      // column's historical data. A field not seen in the sheet yet
      // (integration never had "push header row" run, or a brand-new field)
      // gets appended as a new trailing column here instead.
      const existingHeaders = await readHeaderRow(formConfig.spreadsheetId, sheetTitle);
      const labels = formConfig.fields.map((f) => f.label);
      const headers = mergeHeaderRow(existingHeaders, labels);
      if (headers.length !== existingHeaders.length) {
        await writeHeaderRow(formConfig.spreadsheetId, sheetTitle, headers);
      }

      const row = new Array(headers.length).fill("");
      for (const f of formConfig.fields) {
        const col = headers.indexOf(f.label);
        if (col >= 0) row[col] = toSheetValue(f, data);
      }
      await appendRow(formConfig.spreadsheetId, sheetTitle, row);
    } catch (err) {
      return errorResponse(
        err instanceof Error ? err.message : "Could not submit — please try again",
        502,
      );
    }

    return noStoreOk({ ok: true });
  });
}
