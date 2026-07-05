import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getSiteConfig } from "@/app/(operational-dashboard)/lib/site-config";

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const navSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  children: z.array(linkSchema).default([]),
});

const footerColSchema = z.object({
  title: z.string().min(1),
  links: z.array(linkSchema).default([]),
});

const updateSchema = z.object({
  companyName: z.string().min(1).optional(),
  logo: z.string().nullable().optional(),
  navigations: z.array(navSchema).optional(),
  footerLinks: z.array(footerColSchema).optional(),
  footerText: z.string().nullable().optional(),
});

// GET /api/admin/content — site config (level 0)
export async function GET() {
  return handle(async () => {
    await requireAdmin(0);
    return ok(await getSiteConfig());
  });
}

// PATCH /api/admin/content — update site config
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const body = updateSchema.parse(await req.json());
    await getSiteConfig(); // ensure row exists

    const [row] = await db
      .update(siteConfig)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(siteConfig.id, 1))
      .returning();

    return ok(row);
  });
}
