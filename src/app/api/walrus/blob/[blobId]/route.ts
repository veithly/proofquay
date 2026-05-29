import { NextResponse } from "next/server";
import { fetchWalrusBlob } from "@/lib/walrus";

export async function GET(_req: Request, { params }: { params: Promise<{ blobId: string }> }) {
  const { blobId } = await params;
  try {
    const body = await fetchWalrusBlob(blobId);
    return new NextResponse(body, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: String((error as Error).message ?? error) },
      { status: 502 },
    );
  }
}
