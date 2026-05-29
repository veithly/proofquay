const TATUM_SUI_TESTNET_RPC = "https://sui-testnet.gateway.tatum.io";

type JsonRpcResponse<T> = {
  result?: T;
  error?: { code: number; message: string };
};

type TatumStatus = {
  rpcUrl: string;
  checkpoint: string;
  referenceGasPrice: string;
  chainId: string;
  apiKeyConfigured: boolean;
};

let lastStatus: TatumStatus | null = null;

function waitForRetry(ms: number) {
  return new Promise<void>((done) => {
    globalThis.setTimeout(done, ms);
  });
}

export function getTatumRpcUrl() {
  return process.env.TATUM_SUI_RPC_URL || TATUM_SUI_TESTNET_RPC;
}

export async function tatumRpc<T>(method: string, params: unknown[] = []): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (process.env.TATUM_API_KEY) headers["x-api-key"] = process.env.TATUM_API_KEY;
  let lastError = "";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(getTatumRpcUrl(), {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
      cache: "no-store",
    });
    const json = (await response.json().catch(() => ({}))) as JsonRpcResponse<T>;
    if (response.ok && !json.error) return json.result as T;
    lastError = json.error?.message || `Tatum RPC failed with HTTP ${response.status}`;
    if (response.status !== 429 && response.status < 500) break;
    await waitForRetry(1200 * (attempt + 1));
  }
  throw new Error(lastError);
}

export async function getTatumStatus() {
  try {
    const checkpoint = await tatumRpc<string>("sui_getLatestCheckpointSequenceNumber");
    lastStatus = {
      rpcUrl: getTatumRpcUrl(),
      checkpoint,
      referenceGasPrice: "",
      chainId: "sui-testnet",
      apiKeyConfigured: Boolean(process.env.TATUM_API_KEY),
    };
    return lastStatus;
  } catch (error) {
    if (lastStatus) return lastStatus;
    throw error;
  }
}
