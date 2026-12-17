import { cookies } from "next/headers";
import {
  STAFF_COOKIE,
  checkStaffPin,
  createStaffSession,
  failureDelay,
  readJson,
} from "@/lib/loyalty/server";

/** Staff sign-in for the counter screen that shows the stamp QR. */
export async function POST(request: Request) {
  const { pin } = await readJson(request);
  if (!checkStaffPin(pin)) {
    await failureDelay();
    return Response.json({ ok: false }, { status: 401 });
  }
  const session = createStaffSession();
  (await cookies()).set(STAFF_COOKIE, session.value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: session.maxAge,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(STAFF_COOKIE);
  return Response.json({ ok: true });
}
