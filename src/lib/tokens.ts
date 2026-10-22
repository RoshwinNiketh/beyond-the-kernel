import { createHmac, timingSafeEqual } from "node:crypto";

export function signSession(teamId: string, secret: string, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ id: teamId, exp: now + 7 * 24 * 60 * 60 * 1000 }),
  ).toString("base64url");
  return `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
}
export function verifySession(
  token: string,
  secret: string,
  now = Date.now(),
): string | null {
  try {
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra) return null;
    const expected = createHmac("sha256", secret).update(payload).digest();
    const supplied = Buffer.from(signature, "base64url");
    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    )
      return null;
    const value = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof value.id === "string" &&
      /^[0-9a-f-]{36}$/i.test(value.id) &&
      typeof value.exp === "number" &&
      value.exp > now
      ? value.id
      : null;
  } catch {
    return null;
  }
}
