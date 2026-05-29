# ProofQuay 部署手册

## 目标

使用 `wrangler.jsonc` 作为部署源，通过 OpenNext 部署到 Cloudflare Workers。

## 所需账号

- 已启用 Workers 的 Cloudflare account。
- 当需要生产 quota 和 account attribution 时，需要来自 https://dashboard.tatum.io/ 的 Tatum account。

## 环境变量

本地 `.env.local`：

```text
TATUM_SUI_RPC_URL=https://sui-testnet.gateway.tatum.io
WALRUS_PUBLISHER_URL=https://publisher.walrus-testnet.walrus.space
WALRUS_AGGREGATOR_URL=https://aggregator.walrus-testnet.walrus.space
NEXT_PUBLIC_APP_URL=https://proofquay.workers.dev
NEXT_PRIVATE_MINIMAL_MODE=1
```

可选生产 secret：

```bash
wrangler secret put TATUM_API_KEY
```

`TATUM_API_KEY` 对本地 public-gateway demo 不是必需项，但如果评委要求 Tatum account attribution，提交前应配置。

## 构建

```bash
pnpm install
pnpm build
```

## 本地生产烟测

```bash
pnpm start
```

打开 `http://localhost:3150/app`，seal 一个 packet，打开 receipt，再打开 `/app/feed`。

期望 proof 字段：

- Walrus blob id
- Sui Blob object id
- Tatum checkpoint
- SHA-256 packet digest

## Cloudflare 部署

```bash
pnpm deploy
```

部署命令会先运行 `opennextjs-cloudflare build`，然后执行 `wrangler deploy --config wrangler.jsonc`。

## Cloudflare Bindings

当前构建不需要 D1、KV、R2 或 Queues。

应用使用真实外部服务：

- Walrus testnet publisher
- Walrus testnet aggregator
- Tatum Sui testnet RPC

## 部署后烟测

部署后记录：

```text
Production URL:
Smoke tested at:
Packet blob id:
Sui object id:
Tatum checkpoint:
Receipt URL:
```

然后更新 `stack.lock.json`：

- `deploy.production_url`
- `deploy.smoke_tested_at`

不要在已部署应用 seal 真实 packet 并用 clean browser profile 打开 receipt 之前，把 production smoke 标记为完成。
