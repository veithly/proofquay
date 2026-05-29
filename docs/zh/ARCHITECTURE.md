# ProofQuay 架构

## 系统形态

ProofQuay 是一个通过 OpenNext 部署到 Cloudflare Workers 的 Next.js App Router 应用。产品的关键路径只有一条：

1. 现场用户在 `/app` 审阅或编辑 incident packet。
2. 客户端把 packet 提交到 `POST /api/proofs/seal`。
3. 路由对 JSON 做规范化并计算 SHA-256 digest。
4. 路由把 manifest 上传到 Walrus testnet publisher。
5. Walrus 返回 blob id 和 Sui `Blob` object id。
6. 路由调用 Tatum Sui RPC，读取最新 checkpoint，并对返回的 object id 执行 `sui_getObject`。
7. UI 展示 Walrus blob id、Sui object id、object digest、epoch、checkpoint 和 explorer link。
8. 公开 receipt 路由 `/app/proofs/[blobId]` 从 Walrus aggregator 读回 packet。

## 信任边界

浏览器可以编辑 packet 文本，但不能伪造 receipt。receipt 只在服务器完成两次外部操作后生成：

- Walrus publisher 接受规范化后的 manifest。
- Tatum Sui RPC 返回对应 Walrus object id 的 object data。

服务器不会向浏览器索取 digest 或 object id。服务器自己计算 manifest digest，并自行验证存储 object。

## 真实数据源

| Source | Used For | Code |
| --- | --- | --- |
| Walrus publisher | 存储 incident manifest | `src/lib/walrus.ts` |
| Walrus aggregator | 读取公开 receipt 内容 | `src/app/api/walrus/blob/[blobId]/route.ts` |
| Tatum Sui RPC | 读取 checkpoint 和 Blob object | `src/lib/tatum.ts` |
| Browser local storage | 为本地 feed 保存 recent receipts | `src/app/app/feed/page.tsx` |

## 路由

| Route | Purpose |
| --- | --- |
| `/` | 产品首页和一屏解释 |
| `/app` | Packet composer、manifest preview、seal action |
| `/app/feed` | 本地 receipt feed |
| `/app/proofs/[blobId]` | 基于 Walrus aggregator 的公开 receipt view |
| `/about` | 架构与 sponsor-fit 说明 |
| `/api/proofs/seal` | Walrus publish + Tatum verify |
| `/api/tatum/status` | Tatum checkpoint status |
| `/api/walrus/blob/[blobId]` | 服务端 Walrus aggregator reader |

## 失败模式

如果 Walrus publisher 不可用，seal route 会返回 HTTP 502，UI 会保留 packet 内容。如果 Tatum RPC 不可用，packet 不会被报告为 sealed，因为 proof object 还不能验证。如果用户从另一台浏览器打开 receipt，页面仍会从 Walrus 读回 packet，但 Sui object shortcut 只有在本地 receipt cache 里存在 object id 时才会显示。

## 部署说明

默认目标是 Cloudflare Workers。`wrangler.jsonc` 配置 OpenNext worker entry 和公开环境变量。虽然 public endpoint 目前无需 key 也能响应，`TATUM_API_KEY` 仍应作为 Wrangler secret 添加，用于生产 attribution 和 quota。
