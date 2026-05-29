# ProofQuay Architecture

## System Shape

ProofQuay is a Next.js App Router application deployed through Cloudflare Workers with OpenNext. The product has one critical path:

1. A field user reviews or edits an incident packet in `/app`.
2. The client posts the packet to `POST /api/proofs/seal`.
3. The route canonicalizes the JSON and computes a SHA-256 digest.
4. The route uploads that manifest to the Walrus testnet publisher.
5. Walrus returns a blob id and a Sui `Blob` object id.
6. The route calls Tatum Sui RPC for the latest checkpoint and `sui_getObject` on the returned object id.
7. The UI renders the Walrus blob id, Sui object id, object digest, epoch, checkpoint, and explorer link.
8. The public receipt route `/app/proofs/[blobId]` reads the packet back from the Walrus aggregator.

## Trust Boundary

The browser can edit packet text, but it does not invent the receipt. The receipt comes from the server after two external operations complete:

- Walrus publisher accepts the canonical manifest.
- Tatum Sui RPC returns object data for the returned Walrus object id.

The server never asks the browser for a digest or object id. The server computes the manifest digest and verifies the storage object itself.

## Real Data Sources

| Source | Used For | Code |
| --- | --- | --- |
| Walrus publisher | Stores the incident manifest | `src/lib/walrus.ts` |
| Walrus aggregator | Reads public receipt content | `src/app/api/walrus/blob/[blobId]/route.ts` |
| Tatum Sui RPC | Reads checkpoint and Blob object | `src/lib/tatum.ts` |
| Browser local storage | Saves recent receipts for the local feed | `src/app/app/feed/page.tsx` |

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Product hero and one-screen explanation |
| `/app` | Packet composer, manifest preview, seal action |
| `/app/feed` | Local receipt feed |
| `/app/proofs/[blobId]` | Public receipt view backed by Walrus aggregator |
| `/about` | Architecture and sponsor-fit explanation |
| `/api/proofs/seal` | Walrus publish + Tatum verify |
| `/api/tatum/status` | Tatum checkpoint status |
| `/api/walrus/blob/[blobId]` | Server-side Walrus aggregator reader |

## Failure Modes

If the Walrus publisher is unavailable, the seal route returns an HTTP 502 and the UI keeps the packet intact. If Tatum RPC is unavailable, the packet is not reported as sealed because the proof object cannot be verified. If a user opens a receipt from another browser, the page still reads the packet from Walrus, but the Sui object shortcut appears only when the local receipt cache has the object id.

## Deployment Notes

Cloudflare Workers is the default target. `wrangler.jsonc` configures the OpenNext worker entry and public environment variables. `TATUM_API_KEY` should be added as a Wrangler secret for production attribution and quota even though the public endpoint currently responds without it.
