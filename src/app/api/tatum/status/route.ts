import { NextResponse } from "next/server";
import { getTatumStatus } from "@/lib/tatum";

export async function GET() {
  try {
    return NextResponse.json({ ok: true, ...(await getTatumStatus()) });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String((error as Error).message ?? error) });
  }
}
