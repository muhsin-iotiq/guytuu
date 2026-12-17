import { readJson, verifyStampToken } from "@/lib/loyalty/server";

/** Checks a scanned QR token; the device then records the stamp itself. */
export async function POST(request: Request) {
  const { token } = await readJson(request);
  const result = verifyStampToken(token);
  return Response.json(result, { status: result.ok ? 200 : 400 });
}
