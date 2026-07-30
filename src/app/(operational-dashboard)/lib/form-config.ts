import { z } from "zod";

const formFieldTypeSchema = z.enum([
  "text",
  "textarea",
  "number",
  "email",
  "phone",
  "select",
  "checkbox",
  "date",
  "file",
  "location",
]);

const formFieldSpecSchema = z.object({
  id: z.string().min(1),
  type: formFieldTypeSchema,
  label: z.string().min(1),
  key: z.string().min(1),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional(),
  placeholder: z.string().optional(),
});

export const formConfigSchema = z
  .object({
    visible: z.boolean().default(false),
    displayMode: z.enum(["dialog", "inline"]).default("inline"),
    sheetUrl: z.string().nullable().optional(),
    spreadsheetId: z.string().nullable().optional(),
    gid: z.string().nullable().optional(),
    fields: z.array(formFieldSpecSchema).default([]),
  })
  .default({ visible: false, displayMode: "inline", fields: [] });
