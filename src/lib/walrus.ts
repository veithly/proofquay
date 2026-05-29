import { createHash } from "node:crypto";
import { normalizeSuiAddress } from "@mysten/sui/utils";
import type { IncidentPacket, WalrusBlobObject } from "@/lib/proofquay";
import { tatumRpc } from "@/lib/tatum";

export const WALRUS_PUBLISHER_URL =
  process.env.WALRUS_PUBLISHER_URL || "https://publisher.walrus-testnet.walrus.space";
export const WALRUS_AGGREGATOR_URL =
  process.env.WALRUS_AGGREGATOR_URL || "https://aggregator.walrus-testnet.walrus.space";
export const WALRUS_WRITE_BOUNDARY =
  "Walrus publisher owns the Sui signAndExecute boundary; ProofQuay verifies the returned Blob object through Tatum RPC.";

type WalrusUploadResponse = {
  newlyCreated?: {
    blobObject: {
      id: string;
      blobId: string;
      size: number;
      registeredEpoch?: number;
      certifiedEpoch?: number | null;
      storage?: {
        id?: string;
        endEpoch?: number;
      };
    };
    cost?: number;
  };
};

type SuiObjectResponse = {
  data?: {
    objectId: string;
    digest?: string;
    type?: string;
    previousTransaction?: string;
    content?: {
      fields?: {
        blob_id?: string;
        size?: string;
        registered_epoch?: number;
        certified_epoch?: number | null;
        storage?: {
          fields?: {
            end_epoch?: number;
          };
        };
      };
    };
  };
};

export function packetToManifest(packet: IncidentPacket) {
  const normalized = {
    schema: "proofquay.incident.v1",
    packet,
    createdAt: new Date().toISOString(),
    verifier: {
      walrusNetwork: "testnet",
      tatumRpc: "sui-testnet.gateway.tatum.io",
      suiWriteBoundary: WALRUS_WRITE_BOUNDARY,
    },
  };
  const body = JSON.stringify(normalized, null, 2);
  const bytes = Buffer.from(body, "utf8");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { body, bytes, sha256 };
}

export async function publishToWalrus(bytes: Buffer) {
  const url = `${WALRUS_PUBLISHER_URL}/v1/blobs?epochs=1`;
  const response = await fetch(url, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: bytes.toString("utf8"),
  });
  if (!response.ok) {
    throw new Error(`Walrus publisher failed with HTTP ${response.status}`);
  }
  const json = (await response.json()) as WalrusUploadResponse;
  const created = json.newlyCreated?.blobObject;
  if (!created) {
    throw new Error("Walrus publisher did not return a new blob object for this packet");
  }
  return {
    blobId: created.blobId,
    blobObjectId: created.id,
    size: created.size,
    registeredEpoch: created.registeredEpoch ?? null,
    certifiedEpoch: created.certifiedEpoch ?? null,
    storageObjectId: created.storage?.id ?? null,
    endEpoch: created.storage?.endEpoch ?? null,
    costMist: json.newlyCreated?.cost ?? null,
  };
}

export async function getWalrusBlobObject(objectId: string): Promise<WalrusBlobObject> {
  const normalizedObjectId = normalizeSuiAddress(objectId);
  const result = await tatumRpc<SuiObjectResponse>("sui_getObject", [
    normalizedObjectId,
    {
      showType: true,
      showContent: true,
      showOwner: true,
      showPreviousTransaction: true,
    },
  ]);
  const data = result.data;
  if (!data) throw new Error("Tatum RPC could not find the Walrus blob object");
  const fields = data.content?.fields ?? {};
  return {
    id: data.objectId,
    blobId: String(fields.blob_id ?? ""),
    size: Number(fields.size ?? 0),
    registeredEpoch: fields.registered_epoch ?? null,
    certifiedEpoch: fields.certified_epoch ?? null,
    endEpoch: fields.storage?.fields?.end_epoch ?? null,
    digest: data.digest,
    previousTransaction: data.previousTransaction,
    type: data.type,
  };
}

export async function fetchWalrusBlob(blobId: string) {
  const response = await fetch(`${WALRUS_AGGREGATOR_URL}/v1/blobs/${encodeURIComponent(blobId)}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Walrus aggregator failed with HTTP ${response.status}`);
  return response.text();
}
