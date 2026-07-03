import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}
export function created<T>(data: T): NextResponse {
  return NextResponse.json(data, { status: 201 });
}
export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}
export function errorResponse(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function handle(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ZodError) {
      return errorResponse(err.issues.map((i) => i.message).join(", "), 422);
    }
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("[route error]", err);
    return errorResponse(message, 500);
  }
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function paginated<T>(data: T[], total: number, page: number, pageSize: number): Paginated<T> {
  return { data, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
