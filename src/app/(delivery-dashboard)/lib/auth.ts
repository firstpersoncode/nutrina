import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "@/app/(delivery-dashboard)/lib/env";

export type SessionRole = "admin" | "courier";

export interface SessionPayload {
  sub: string;
  role: SessionRole;
  name?: string;
  [key: string]: unknown;
}

const ALG = "HS256";
const SESSION_TTL = "7d";

function secretKey(): Uint8Array {
  return new TextEncoder().encode(env.jwtSecret());
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(env.sessionCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(env.sessionCookieName());
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(env.sessionCookieName())?.value;
  if (!token) return null;
  return verifySession(token);
}

export class AuthError extends Error {
  constructor(public code: "UNAUTHENTICATED" | "FORBIDDEN") {
    super(code);
    this.name = "AuthError";
  }
}

export async function requireCourier(): Promise<SessionPayload> {
  const s = await getSession();
  if (!s || s.role !== "courier") throw new AuthError("UNAUTHENTICATED");
  return s;
}
