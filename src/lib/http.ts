import "server-only";
import { createHmac, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, rpc } from "./database";
import { KEY_ALPHABET } from "./validation";
import { signSession, verifySession } from "./tokens";

const COOKIE = "btk_team";
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32)
    throw new AppError(
      "Registration is being prepared. Please check back shortly.",
      503,
    );
  return value;
}
export function newKey() {
  return Array.from(
    { length: 8 },
    () => KEY_ALPHABET[randomInt(KEY_ALPHABET.length)],
  ).join("");
}
export async function setSession(id: string) {
  (await cookies()).set(COOKIE, signSession(id, secret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}
export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
export async function sessionTeam() {
  const token = (await cookies()).get(COOKIE)?.value;
  const id = token && verifySession(token, secret());
  if (!id) throw new AppError("Sign in with your team key to continue.", 401);
  return id;
}
export function requireOrigin(request: Request) {
  const origin = request.headers.get("origin");
  // Next.js can normalize request.url to an internal hostname. Host retains
  // the browser-facing hostname in local and Vercel deployments.
  let sameHost = false;
  try {
    sameHost = Boolean(
      origin && new URL(origin).host === request.headers.get("host"),
    );
  } catch {
    /* Invalid origin. */
  }
  if (!sameHost)
    throw new AppError("Please submit this form from the website.", 403);
}
export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<T> {
  requireOrigin(request);
  const body = await request.text();
  if (body.length > 8192) throw new AppError("This form is too large.", 413);
  try {
    return schema.parse(JSON.parse(body));
  } catch (error) {
    if (error instanceof z.ZodError)
      throw new AppError(error.issues[0]?.message ?? "Check the form details.");
    throw new AppError("The form could not be read. Please try again.");
  }
}
export async function rateLimit(
  request: Request,
  action: string,
  limit: number,
  seconds: number,
) {
  const ip = process.env.VERCEL
    ? (
        request.headers.get("x-vercel-forwarded-for") ??
        request.headers.get("x-forwarded-for") ??
        "unknown"
      )
        .split(",")[0]
        .trim()
    : "local";
  const bucket = createHmac("sha256", secret())
    .update(`${action}:${ip}`)
    .digest("hex");
  if (
    !(await rpc<boolean>("consume_rate_limit", {
      p_bucket: bucket,
      p_limit: limit,
      p_seconds: seconds,
    }))
  )
    throw new AppError(
      "Too many attempts. Please wait a few minutes before trying again.",
      429,
    );
}
export function json(value: unknown, status = 200) {
  return NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export function failure(error: unknown) {
  return json(
    {
      error:
        error instanceof AppError
          ? error.message
          : "Something went wrong. Please try again shortly.",
    },
    error instanceof AppError ? error.status : 500,
  );
}
