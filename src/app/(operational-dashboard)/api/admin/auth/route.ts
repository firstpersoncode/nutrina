import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import {
  clearSessionCookie,
  getSession,
  setSessionCookie,
  signSession,
  verifyPassword,
} from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

const signInSchema = z.object({
  username: z.string().min(1, "username required"),
  password: z.string().min(1, "password required"),
});

// POST /api/admin/auth — sign in
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = signInSchema.parse(await req.json());

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.username, body.username))
      .limit(1);

    // Uniform error to avoid username enumeration.
    if (!admin || !(await verifyPassword(body.password, admin.password))) {
      return errorResponse("Invalid username or password", 401);
    }

    const token = await signSession({
      sub: admin.id,
      role: "admin",
      accessLevel: admin.accessLevel,
      name: admin.name,
    });
    await setSessionCookie(token);

    return ok({
      id: admin.id,
      name: admin.name,
      username: admin.username,
      accessLevel: admin.accessLevel,
    });
  });
}

// GET /api/admin/auth — current admin
export async function GET() {
  return handle(async () => {
    const s = await getSession();
    if (!s || s.role !== "admin") return errorResponse("UNAUTHENTICATED", 401);
    return ok({
      id: s.sub,
      name: s.name,
      accessLevel: s.accessLevel ?? 0,
    });
  });
}

// DELETE /api/admin/auth — sign out
export async function DELETE() {
  return handle(async () => {
    await clearSessionCookie();
    return ok({ success: true });
  });
}
