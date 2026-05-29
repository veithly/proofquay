import { spawnSync } from "node:child_process";
import { copyFile, mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const liveUrl = process.env.PROOFQUAY_RECORD_URL || "https://proofquay.veithly.workers.dev";
const dirs = {
  artifacts: path.join(root, "artifacts"),
  recording: path.join(root, "pitch", "recording"),
  raw: path.join(root, "pitch", "recording", "_raw"),
  screenshots: path.join(root, "pitch", "screenshots"),
  deck: path.join(root, "pitch", "deck-thumbs"),
  combinedAssets: path.join(root, "pitch", "polish-combined", "assets"),
};

async function ensureDirs() {
  await Promise.all(Object.values(dirs).map((dir) => mkdir(dir, { recursive: true })));
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
  }
}

function slideHtml({ eyebrow, title, body, points, proof }) {
  const pointHtml = points.map((point) => `<li>${point}</li>`).join("");
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        width: 1920px;
        height: 1200px;
        overflow: hidden;
        background: #07111f;
        color: #f8fafc;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .frame {
        width: 100%;
        height: 100%;
        padding: 72px;
        background:
          linear-gradient(rgba(59, 130, 246, .08) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59, 130, 246, .08) 1px, transparent 1px),
          radial-gradient(circle at 78% 20%, rgba(74, 222, 128, .18), transparent 32%),
          #07111f;
        background-size: 44px 44px, 44px 44px, auto, auto;
      }
      .brand { display: flex; align-items: center; justify-content: space-between; color: #93c5fd; font-size: 24px; font-weight: 800; letter-spacing: .24em; text-transform: uppercase; }
      .grid { display: grid; grid-template-columns: .95fr 1.05fr; gap: 64px; align-items: center; height: calc(100% - 80px); }
      h1 { margin: 0; font-size: 92px; line-height: .95; letter-spacing: -.04em; max-width: 840px; }
      p { margin: 32px 0 0; color: #bac7d5; font-size: 34px; line-height: 1.35; max-width: 820px; }
      .card { border: 1px solid rgba(148, 163, 184, .24); border-radius: 36px; background: rgba(15, 23, 42, .82); padding: 42px; box-shadow: 0 28px 90px rgba(0,0,0,.38); }
      ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 22px; }
      li { border: 1px solid rgba(148, 163, 184, .22); border-radius: 22px; padding: 24px; color: #dbeafe; font-size: 28px; line-height: 1.25; background: rgba(2, 6, 23, .55); }
      .proof { margin-top: 28px; border-radius: 24px; border: 1px solid rgba(74, 222, 128, .34); background: rgba(74, 222, 128, .10); color: #bbf7d0; padding: 26px; font: 700 24px ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-word; }
      .eyebrow { color: #4ade80; font-size: 24px; font-weight: 900; letter-spacing: .28em; text-transform: uppercase; }
    </style>
  </head>
  <body>
    <main class="frame">
      <div class="brand"><span>ProofQuay</span><span>Tatum x Walrus</span></div>
      <section class="grid">
        <div>
          <div class="eyebrow">${eyebrow}</div>
          <h1>${title}</h1>
          <p>${body}</p>
        </div>
        <aside class="card">
          <ul>${pointHtml}</ul>
          <div class="proof">${proof}</div>
        </aside>
      </section>
    </main>
  </body>
</html>`;
}

async function renderDeckThumbs(page) {
  const slides = [
    {
      file: "slide-01.png",
      eyebrow: "Cold open",
      title: "Evidence packets that survive the first retelling.",
      body: "A field lead seals the first incident record before the story changes across vendors, insurers, and tenants.",
      points: ["One packet, three evidence items", "Walrus stores the manifest", "Tatum verifies the returned Sui Blob object"],
      proof: "Hero result: blob id + Sui object id + Tatum checkpoint",
    },
    {
      file: "slide-02.png",
      eyebrow: "The trade-off",
      title: "File links are easy to edit. Chain explorers are hard to use.",
      body: "ProofQuay keeps the operator workflow short while exposing storage and RPC proof in the receipt.",
      points: ["No token dashboard", "No passive upload widget", "Proof identifiers stay visible"],
      proof: "User case: warehouse coolant leak, west loading bay",
    },
    {
      file: "slide-04.png",
      eyebrow: "How it works",
      title: "Walrus writes the packet. Tatum verifies the object.",
      body: "The server canonicalizes the manifest, uploads it to Walrus, then reads the returned Sui object through Tatum RPC.",
      points: ["Canonical manifest SHA-256", "Walrus blob and Blob object", "Sui checkpoint and object digest"],
      proof: "Live smoke: checkpoint 342559075",
    },
    {
      file: "slide-05.png",
      eyebrow: "Submission ask",
      title: "Open the proof desk and seal the first packet.",
      body: "The live app is deployed on Cloudflare Workers and the production receipt can be opened by blob id.",
      points: ["Live URL: proofquay.veithly.workers.dev", "Receipt path: /app/proofs/[blobId]", "Repo and video links fit the form"],
      proof: "Smoke blob: RF-OwcN7e71tZNXDZHfYrSPKbqhXOVJiJfkgH9oSurg",
    },
  ];

  for (const slide of slides) {
    await page.setViewportSize({ width: 1920, height: 1200 });
    await page.setContent(slideHtml(slide), { waitUntil: "load" });
    await page.screenshot({ path: path.join(dirs.deck, slide.file) });
  }
}

async function captureProductPath() {
  await rm(dirs.raw, { recursive: true, force: true });
  await mkdir(dirs.raw, { recursive: true });
  const cues = [];
  const browser = await chromium.launch({
    args: ["--window-size=1920,1200", "--hide-scrollbars", "--force-device-scale-factor=1"],
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1200 },
    deviceScaleFactor: 1,
    recordVideo: { dir: dirs.raw, size: { width: 1920, height: 1200 } },
  });
  const page = await context.newPage();
  const started = Date.now();
  const cue = (id) => cues.push({ id, atMs: Date.now() - started });

  await renderDeckThumbs(page);

  cue("01-home");
  await page.goto(liveUrl, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(dirs.screenshots, "01-home.png") });
  await page.getByRole("link", { name: /Open proof desk|Seal a packet/i }).first().click();

  cue("02-compose");
  await page.getByRole("heading", { name: "Assemble the packet, then seal it." }).waitFor();
  await page.screenshot({ path: path.join(dirs.screenshots, "02-compose.png") });
  await page.getByLabel("Door camera still content").fill("Frame hash 92b7... confirms the first visible spill at 21:14, before the route closure.");

  cue("03-seal");
  await page.getByRole("button", { name: /Seal 3 evidence items/ }).click();
  await page.getByText("Packet sealed").waitFor({ timeout: 60_000 });
  await page.screenshot({ path: path.join(dirs.screenshots, "03-sealed.png") });

  cue("04-receipt");
  await page.getByRole("link", { name: "Open receipt" }).click();
  await page.getByText("Evidence manifest").waitFor({ timeout: 60_000 });
  await page.screenshot({ path: path.join(dirs.screenshots, "04-receipt.png") });

  cue("05-feed");
  await page.goto(`${liveUrl}/app/feed`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(dirs.screenshots, "05-feed.png") });
  await page.waitForTimeout(1200);

  const video = page.video();
  await context.close();
  await browser.close();

  const rawPath = await video.path();
  await rename(rawPath, path.join(dirs.recording, "raw.webm"));
  const endedMs = Date.now() - started;
  const cuesWithEnd = [...cues, { id: "end", atMs: endedMs }];
  await writeFile(path.join(dirs.recording, "cues.json"), JSON.stringify(cuesWithEnd, null, 2));
  await writeFile(path.join(dirs.recording, "cues-tight.json"), JSON.stringify(cuesWithEnd, null, 2));
}

async function transcodeAndStage() {
  run("ffmpeg", [
    "-y",
    "-i",
    path.join(dirs.recording, "raw.webm"),
    "-vf",
    "scale=1920:1200,format=yuv420p,unsharp=5:5:0.6:5:5:0.0,eq=contrast=1.04:saturation=1.08",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "17",
    "-an",
    path.join(dirs.recording, "tight.mp4"),
  ]);
  await copyFile(path.join(dirs.recording, "tight.mp4"), path.join(dirs.combinedAssets, "tight.mp4"));
  for (const file of ["slide-01.png", "slide-02.png", "slide-04.png", "slide-05.png"]) {
    await copyFile(path.join(dirs.deck, file), path.join(dirs.combinedAssets, file));
  }
  await writeFile(
    path.join(dirs.artifacts, "narration.json"),
    JSON.stringify(
      {
        $schema: "narration.v1",
        language: "en",
        voice: "stepfun:stepaudio-2.5-tts:cixingnansheng",
        instruction:
          "Confident, calm hackathon narration. Native English pronunciation for ProofQuay, Tatum, Walrus, and Sui. Slightly slower than chat.",
        status: "blocked-waiting-for-STEP_API_KEY",
        scenes: [
          {
            id: "01-hook",
            title: "Hook",
            text: "A field incident changes the moment people retell it. ProofQuay seals the first packet before the record drifts.",
            audio_path: "pitch/audio/01-hook.mp3",
            duration_ms: null,
            focus: [{ at_ms: 3000, selector: "h1", mode: "marker_sweep" }],
          },
          {
            id: "02-proof-desk",
            title: "Proof desk",
            text: "The operator reviews the packet, changes one evidence line, and stores the canonical manifest on Walrus.",
            audio_path: "pitch/audio/02-proof-desk.mp3",
            duration_ms: null,
            focus: [{ at_ms: 5000, selector: "[data-hero-composition='incident evidence desk']", mode: "component_lift" }],
          },
          {
            id: "03-seal",
            title: "Seal",
            text: "One click returns the Walrus blob id, the Sui Blob object id, and a Tatum checkpoint.",
            audio_path: "pitch/audio/03-seal.mp3",
            duration_ms: null,
            focus: [{ at_ms: 6000, selector: "text=Packet sealed", mode: "component_lift" }],
          },
          {
            id: "04-receipt",
            title: "Public receipt",
            text: "The receipt route reads the stored manifest back from the Walrus aggregator by blob id.",
            audio_path: "pitch/audio/04-receipt.mp3",
            duration_ms: null,
            focus: [{ at_ms: 4000, selector: "text=Evidence manifest", mode: "component_lift" }],
          },
          {
            id: "05-ask",
            title: "Ask",
            text: "Open the live URL, seal the first packet, and inspect the production receipt.",
            audio_path: "pitch/audio/05-ask.mp3",
            duration_ms: null,
            focus: [{ at_ms: 3000, selector: "text=ProofQuay", mode: "marker_sweep" }],
          },
        ],
      },
      null,
      2,
    ),
  );
}

await ensureDirs();
await captureProductPath();
await transcodeAndStage();
console.log(`Recorded ProofQuay visual assets from ${liveUrl}`);
