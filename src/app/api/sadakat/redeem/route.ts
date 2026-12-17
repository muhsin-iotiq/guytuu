import { checkStaffPin, failureDelay, readJson } from "@/lib/loyalty/server";

/** Staff confirms a gift handed over at the counter. */
export async function POST(request: Request) {
  const { pin } = await readJson(request);
  if (!checkStaffPin(pin)) {
    await failureDelay();
    return Response.json({ ok: false }, { status: 401 });
  }
  return Response.json({ ok: true });
}
