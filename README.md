# ProofQuay

ProofQuay turns a field incident into a verifiable evidence packet. The packet is stored on Walrus testnet, then the returned Walrus `Blob` object is read through Tatum's Sui RPC so the receipt shows a real blob id, Sui object id, object digest, epoch, and checkpoint.

Live app: https://proofquay.veithly.workers.dev

Source repo: https://github.com/veithly/proofquay

Production smoke receipt: https://proofquay.veithly.workers.dev/app/proofs/RF-OwcN7e71tZNXDZHfYrSPKbqhXOVJiJfkgH9oSurg

## What It Does

- Builds a structured incident packet with multiple evidence items.
- Uploads the canonical packet manifest to the Walrus testnet publisher.
- Queries the returned Walrus Sui object through `https://sui-testnet.gateway.tatum.io`.
- Opens a public receipt route that reads the packet back from the Walrus aggregator.

## Why It Matters

Incident reports often change as they move from field teams to managers, insurers, tenants, and contractors. ProofQuay gives the first responder a compact receipt that says what was observed, where it was observed, and which Sui object backs the stored packet.

## Architecture

Browser packet composer -> Next.js route handler -> Walrus publisher -> Tatum Sui RPC -> public receipt page.

The core implementation lives in:

- `src/app/app/page.tsx` for the compose-and-seal surface.
- `src/app/api/proofs/seal/route.ts` for Walrus publishing and Tatum verification.
- `src/lib/walrus.ts` for publisher, aggregator, and Sui object helpers.
- `src/lib/tatum.ts` for JSON-RPC calls to Tatum's Sui endpoint.

## Run Locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3150`.

## Environment

The public Tatum Sui RPC endpoint currently responds without a key, but `TATUM_API_KEY` is supported and should be configured for the submitted deployment.

```bash
TATUM_API_KEY=
TATUM_SUI_RPC_URL=https://sui-testnet.gateway.tatum.io
WALRUS_PUBLISHER_URL=https://publisher.walrus-testnet.walrus.space
WALRUS_AGGREGATOR_URL=https://aggregator.walrus-testnet.walrus.space
```

## Hackathon Video

The silent combined pitch-demo render is at `pitch/recording/pitch-demo-combined.mp4`.
The final narrated video requires real StepFun `stepaudio-2.5-tts` assets:

```bash
pnpm video:finalize
```

That command reads `pitch/polish-combined/narration.json`, writes the required narration MP3s, muxes BGM once with ffmpeg, and outputs `pitch/recording/pitch-demo-combined-final.mp4`.
