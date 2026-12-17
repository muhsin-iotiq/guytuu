import { cookies } from "next/headers";
import {
  QR_ROTATE_MS,
  STAFF_COOKIE,
  createStampToken,
  isStaffSession,
} from "@/lib/loyalty/server";

/** A fresh single-stamp token for the counter QR (staff only). */
export async function GET() {
  const session = (await cookies()).get(STAFF_COOKIE)?.value;
  if (!isStaffSession(session)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const { token, expiresAt } = createStampToken();
  return Response.json(
    { ok: true, token, expiresAt, rotateMs: QR_ROTATE_MS },
    { headers: { "Cache-Control": "no-store" } },
  );
}
