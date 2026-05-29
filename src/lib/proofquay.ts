export type EvidenceItem = {
  id: string;
  label: string;
  kind: "photo" | "audio" | "note" | "sensor" | "document";
  content: string;
  source: string;
};

export type IncidentPacket = {
  title: string;
  location: string;
  steward: string;
  urgency: "routine" | "escalated" | "critical";
  summary: string;
  evidence: EvidenceItem[];
};

export type WalrusBlobObject = {
  id: string;
  blobId: string;
  size: number;
  registeredEpoch: number | null;
  certifiedEpoch: number | null;
  endEpoch: number | null;
  digest?: string;
  previousTransaction?: string;
  type?: string;
};

export type ProofReceipt = {
  ok: true;
  packet: IncidentPacket;
  packetSha256: string;
  manifestBytes: number;
  sealedAt: string;
  walrus: {
    network: "testnet";
    publisherUrl: string;
    aggregatorUrl: string;
    blobId: string;
    blobObjectId: string;
    storageObjectId: string | null;
    costMist: number | null;
  };
  tatum: {
    rpcUrl: string;
    checkpoint: string;
    referenceGasPrice: string;
    object: WalrusBlobObject;
  };
  links: {
    blob: string;
    objectExplorer: string;
    transactionExplorer: string | null;
    receiptPath: string;
  };
};

export const DEFAULT_PACKET: IncidentPacket = {
  title: "Warehouse coolant leak, west loading bay",
  location: "Dock 7, 41.8781,-87.6298",
  steward: "Mina Patel, night operations lead",
  urgency: "escalated",
  summary:
    "A forklift operator reports a coolant trail crossing the west loading bay. The site lead needs one bundle that cannot be quietly edited after maintenance, insurance, and the tenant all see it.",
  evidence: [
    {
      id: "photo-door",
      label: "Door camera still",
      kind: "photo",
      source: "Bay camera C-17",
      content: "Frame hash 92b7... shows the first visible spill at 21:14 local time.",
    },
    {
      id: "floor-note",
      label: "Floor supervisor note",
      kind: "note",
      source: "Mina's phone",
      content: "Absorbent pads placed at 21:23; tenant route closed at 21:25.",
    },
    {
      id: "sensor-temp",
      label: "Temperature sensor window",
      kind: "sensor",
      source: "Cold-room probe CR-3",
      content: "Reading drifted from 3.1 C to 6.4 C between 21:08 and 21:31.",
    },
  ],
};

export function shortId(value: string, head = 8, tail = 6) {
  if (!value) return "";
  return value.length <= head + tail + 3 ? value : `${value.slice(0, head)}...${value.slice(-tail)}`;
}

export function objectExplorerUrl(objectId: string) {
  return `https://testnet.suivision.xyz/object/${objectId}`;
}

export function transactionExplorerUrl(digest?: string | null) {
  return digest ? `https://testnet.suivision.xyz/txblock/${digest}` : null;
}
