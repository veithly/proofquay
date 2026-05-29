import { NextResponse } from "next/server";
import { z } from "zod";
import { getTatumStatus } from "@/lib/tatum";
import { objectExplorerUrl, transactionExplorerUrl } from "@/lib/proofquay";
import {
  WALRUS_AGGREGATOR_URL,
  WALRUS_PUBLISHER_URL,
  getWalrusBlobObject,
  packetToManifest,
  publishToWalrus,
} from "@/lib/walrus";

const Evidence = z.object({
  id: z.string().min(2).max(80),
  label: z.string().min(2).max(120),
  kind: z.enum(["photo", "audio", "note", "sensor", "document"]),
  content: z.string().min(2).max(1000),
  source: z.string().min(2).max(160),
});

const Packet = z.object({
  title: z.string().min(4).max(160),
  location: z.string().min(2).max(160),
  steward: z.string().min(2).max(120),
  urgency: z.enum(["routine", "escalated", "critical"]),
  summary: z.string().min(20).max(1200),
  evidence: z.array(Evidence).min(2).max(8),
});

export async function POST(req: Request) {
  const parsed = Packet.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Packet needs a title, location, steward, summary, and at least two evidence items." },
      { status: 400 },
    );
  }

  try {
    const manifest = packetToManifest(parsed.data);
    const walrus = await publishToWalrus(manifest.bytes);
    const [tatum, object] = await Promise.all([
      getTatumStatus(),
      getWalrusBlobObject(walrus.blobObjectId),
    ]);
    const txUrl = transactionExplorerUrl(object.previousTransaction);

    return NextResponse.json({
      ok: true,
      packet: parsed.data,
      packetSha256: manifest.sha256,
      manifestBytes: manifest.bytes.length,
      sealedAt: new Date().toISOString(),
      walrus: {
        network: "testnet",
        publisherUrl: WALRUS_PUBLISHER_URL,
        aggregatorUrl: WALRUS_AGGREGATOR_URL,
        blobId: walrus.blobId,
        blobObjectId: walrus.blobObjectId,
        storageObjectId: walrus.storageObjectId,
        costMist: walrus.costMist,
      },
      tatum: {
        rpcUrl: tatum.rpcUrl,
        checkpoint: tatum.checkpoint,
        referenceGasPrice: tatum.referenceGasPrice,
        object,
      },
      links: {
        blob: `${WALRUS_AGGREGATOR_URL}/v1/blobs/${walrus.blobId}`,
        objectExplorer: objectExplorerUrl(walrus.blobObjectId),
        transactionExplorer: txUrl,
        receiptPath: `/app/proofs/${encodeURIComponent(walrus.blobId)}`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: String((error as Error).message ?? error) },
      { status: 502 },
    );
  }
}
