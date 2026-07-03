import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getSiteConfig } from "@/app/(operational-dashboard)/lib/site-config";

const heroSchema = z.object({
  image: z.string(),
  title: z.string().optional(),
  href: z.string().optional(),
});

const filterSchema = z.object({
  label: z.string(),
  type: z.enum(["label", "promo"]),
  value: z.string(),
});

const updateSchema = z.object({
  featuredProducts: z.array(z.string()).optional(),
  featuredPromos: z.array(z.string()).optional(),
  heroBanners: z.array(heroSchema).optional(),
  sectionProducts: z.array(z.string()).optional(),
  sectionPromos: z.array(z.string()).optional(),
  featuredBlogs: z.array(z.string()).optional(),
  productFilters: z.array(filterSchema).optional(),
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
