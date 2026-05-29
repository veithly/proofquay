# ProofQuay Deployment Runbook

## Target

Cloudflare Workers with OpenNext, using `wrangler.jsonc` as the deployment source.

## Required Accounts

- Cloudflare account with Workers enabled.
- Tatum account from https://dashboard.tatum.io/ when production quota and account attribution are needed.

## Environment

Local `.env.local`:

```text
TATUM_SUI_RPC_URL=https://sui-testnet.gateway.tatum.io
WALRUS_PUBLISHER_URL=https://publisher.walrus-testnet.walrus.space
WALRUS_AGGREGATOR_URL=https://aggregator.walrus-testnet.walrus.space
NEXT_PUBLIC_APP_URL=https://proofquay.workers.dev
NEXT_PRIVATE_MINIMAL_MODE=1
```

Optional production secret:

```bash
wrangler secret put TATUM_API_KEY
```

`TATUM_API_KEY` is not needed for the local public-gateway demo, but it should be set before submission if the judges require account-attributed Tatum usage.

## Build

```bash
pnpm install
pnpm build
```

## Local Production Smoke

```bash
pnpm start
```

Open `http://localhost:3150/app`, seal a packet, open the receipt, then open `/app/feed`.

Expected proof fields:

- Walrus blob id
- Sui Blob object id
- Tatum checkpoint
- SHA-256 packet digest

## Cloudflare Deploy

```bash
pnpm deploy
```

The deploy command runs `opennextjs-cloudflare build` and then `wrangler deploy --config wrangler.jsonc`.

## Cloudflare Bindings

Current build does not require D1, KV, R2, or Queues.

The app uses live external services:

- Walrus testnet publisher
- Walrus testnet aggregator
- Tatum Sui testnet RPC

## Post-Deploy Smoke

After deploy, record:

```text
Production URL:
Smoke tested at:
Packet blob id:
Sui object id:
Tatum checkpoint:
Receipt URL:
```

Then update `stack.lock.json`:

- `deploy.production_url`
- `deploy.smoke_tested_at`

Do not mark production smoke complete until the deployed app has sealed a real packet and opened its receipt in a clean browser profile.
