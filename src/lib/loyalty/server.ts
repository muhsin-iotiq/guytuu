import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Stateless stamp tokens for the loyalty card.
 *
 * The counter screen asks for a fresh token every QR_ROTATE_MS; each token is
 * `<nonce>.<expiry>.<hmac>`, so it cannot be forged without LOYALTY_SECRET and
 * stops working TOKEN_TTL_MS after it was issued. There is no database: the
 * customer's device remembers the nonces it has used, so one QR gives one
 * stamp per phone.
 */

export const QR_ROTATE_MS = 30_000;
/** Rotation time plus a margin for scanning and opening the page. */
const TOKEN_TTL_MS = 90_000;
const STAFF_SESSION_MS = 12 * 60 * 60 * 1000;
export const STAFF_COOKIE = "guytu_kasa";

const DEV_SECRET = "dev-only-guytu-loyalty-secret";
const DEV_PIN = "1234";

function secret(): string {
  const value = process.env.LOYALTY_SECRET;
  if (value && value.length >= 16) return value;
  if (process.env.NODE_ENV !== "production") return DEV_SECRET;
  throw new Error("LOYALTY_SECRET must be set (at least 16 characters).");
}

function staffPin(): string {
  const value = process.env.STAFF_PIN;
  if (value && value.length >= 4) return value;
  if (process.env.NODE_ENV !== "production") return DEV_PIN;
  throw new Error("STAFF_PIN must be set (at least 4 characters).");
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createStampToken(now = Date.now()) {
  const nonce = randomBytes(9).toString("base64url");
  const expiresAt = now + TOKEN_TTL_MS;
  const payload = `${nonce}.${expiresAt.toString(36)}`;
  return { token: `${payload}.${sign(`stamp.${payload}`)}`, expiresAt };
}

export type StampCheck =
  | { ok: true; id: string }
  | { ok: false; reason: "invalid" | "expired" };

export function verifyStampToken(token: unknown, now = Date.now()): StampCheck {
  if (typeof token !== "string" || token.length > 200) {
    return { ok: false, reason: "invalid" };
  }
  const [nonce, expiry, signature, extra] = token.split(".");
  if (!nonce || !expiry || !signature || extra !== undefined) {
    return { ok: false, reason: "invalid" };
  }
  if (!safeEqual(signature, sign(`stamp.${nonce}.${expiry}`))) {
    return { ok: false, reason: "invalid" };
  }
  if (parseInt(expiry, 36) < now) return { ok: false, reason: "expired" };
  return { ok: true, id: nonce };
}

export function checkStaffPin(pin: unknown): boolean {
  if (typeof pin !== "string" || pin.length > 32) return false;
  // Compare digests so the comparison takes the same time for any length.
  return safeEqual(sign(`pin.${pin}`), sign(`pin.${staffPin()}`));
}

export function createStaffSession(now = Date.now()) {
  const expiresAt = now + STAFF_SESSION_MS;
  const payload = expiresAt.toString(36);
  return {
    value: `${payload}.${sign(`kasa.${payload}`)}`,
    maxAge: Math.floor(STAFF_SESSION_MS / 1000),
  };
}

export function isStaffSession(value: string | undefined, now = Date.now()) {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(`kasa.${payload}`))) return false;
  return parseInt(payload, 36) > now;
}

/** Slows down PIN guessing; there is no shared store for real rate limits. */
export function failureDelay() {
  return new Promise((resolve) => setTimeout(resolve, 700));
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}
