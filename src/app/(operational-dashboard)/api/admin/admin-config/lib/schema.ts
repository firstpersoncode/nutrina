import { z } from "zod";

// `googleSheetsPrivateKey` is a write-only secret: omit it to leave the
// stored value unchanged, or send a non-empty string to replace it. GET never
// echoes the raw key back (see route.ts).
export const adminConfigWriteSchema = z.object({
  googleSheetsClientEmail: z.string().nullable().optional(),
  googleSheetsPrivateKey: z.string().min(1).optional(),
  contactWhatsapp: z.string().nullable().optional(),
});
