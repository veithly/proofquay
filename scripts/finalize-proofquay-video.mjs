import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import dotenv from "dotenv";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const workspace = path.resolve(root, "..");

dotenv.config({ path: path.join(root, ".env.local") });
dotenv.config({ path: path.join(root, ".env") });

const paths = {
  manifest: path.join(root, "pitch", "polish-combined", "narration.json"),
  assets: path.join(root, "pitch", "polish-combined", "assets"),
  chunks: path.join(root, "pitch", "polish-combined", "tts_chunks"),
  silentVideo: path.join(root, "pitch", "recording", "pitch-demo-combined.mp4"),
  finalVideo: path.join(root, "pitch", "recording", "pitch-demo-combined-final.mp4"),
  music: path.join(workspace, "hackathonhunter", "assets", "music", "01_future_forward.mp3"),
  ttsScript: path.join(workspace, "hackathonhunter", "scripts", "narrate_tts.ts")
};

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell: false,
    ...options
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit ${result.status}`);
  }
}

function capture(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed: ${result.stderr}`);
  }
  return result.stdout.trim();
}

function npxBin() {
  return process.platform === "win32" ? "npx.cmd" : "npx";
}

async function readManifest() {
  return JSON.parse(await readFile(paths.manifest, "utf8"));
}

function assetPath(scene) {
  return path.join(paths.assets, scene.asset_name);
}

function missingAssets(manifest) {
  return manifest.scenes.filter((scene) => !existsSync(assetPath(scene)));
}

function failForMissingKey(missing) {
  console.error("STEP_API_KEY is required to generate the final narrated video.");
  console.error("Missing audio assets:");
  for (const scene of missing) {
    console.error(`- ${scene.asset_name} (${scene.id})`);
  }
  console.error("Official StepFun TTS docs: https://platform.stepfun.ai/docs/en/api-reference/audio/create_audio");
  console.error("Set STEP_API_KEY in .env.local, then run: pnpm video:finalize");
  process.exit(2);
}

async function generateNarrationIfNeeded(manifest) {
  const missing = missingAssets(manifest);
  if (!missing.length) return;
  if (!process.env.STEP_API_KEY) failForMissingKey(missing);

  const env = {
    ...process.env,
    STEP_BASE_URL: process.env.STEP_BASE_URL || "https://api.stepfun.com/v1",
    STEP_TTS_MODEL: process.env.STEP_TTS_MODEL || "stepaudio-2.5-tts",
    STEP_TTS_VOICE: process.env.STEP_TTS_VOICE || "cixingnansheng",
    STEP_TTS_FORMAT: "mp3",
    STEP_TTS_INSTRUCTION:
      process.env.STEP_TTS_INSTRUCTION ||
      "Confident, calm hackathon narration. Native English pronunciation for ProofQuay, Tatum, Walrus, and Sui. Slightly slower than chat."
  };

  run(npxBin(), ["tsx", paths.ttsScript, paths.manifest], { env });

  const updated = await readManifest();
  await mkdir(paths.assets, { recursive: true });
  for (const scene of updated.scenes) {
    const generated = path.join(paths.chunks, `${scene.id}.mp3`);
    if (!existsSync(generated)) {
      throw new Error(`TTS chunk missing after generation: ${generated}`);
    }
    await copyFile(generated, assetPath(scene));
  }
  updated.status = "tts-generated";
  await writeFile(paths.manifest, `${JSON.stringify(updated, null, 2)}\n`);
}

function ffprobeDurationSeconds(file) {
  return Number(capture("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file]));
}

function buildFilter(scenes, bgmInputIndex) {
  const narrationFilters = scenes.map((scene, index) => {
    const input = index + 1;
    const delay = Number(scene.start_ms || 0);
    return `[${input}:a]aresample=48000,volume=1.0,adelay=${delay}:all=1[n${index}]`;
  });
  const narrationInputs = scenes.map((_, index) => `[n${index}]`).join("");
  return [
    ...narrationFilters,
    `${narrationInputs}amix=inputs=${scenes.length}:duration=longest:normalize=0[voice]`,
    `[${bgmInputIndex}:a]aresample=48000,volume=0.20[bgm]`,
    "[bgm][voice]sidechaincompress=threshold=0.025:ratio=8:attack=25:release=350[ducked]",
    "[ducked][voice]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
  ].join(";");
}

function muxFinalVideo(manifest) {
  if (!existsSync(paths.silentVideo)) {
    throw new Error(`Silent HyperFrames render missing: ${paths.silentVideo}`);
  }
  if (!existsSync(paths.music)) {
    throw new Error(`BGM track missing: ${paths.music}`);
  }

  const scenes = [...manifest.scenes].sort((a, b) => Number(a.start_ms || 0) - Number(b.start_ms || 0));
  const args = ["-y", "-i", paths.silentVideo];
  for (const scene of scenes) args.push("-i", assetPath(scene));
  args.push("-stream_loop", "-1", "-i", paths.music);

  const duration = ffprobeDurationSeconds(paths.silentVideo).toFixed(3);
  const bgmInputIndex = scenes.length + 1;
  args.push(
    "-filter_complex",
    buildFilter(scenes, bgmInputIndex),
    "-map",
    "0:v:0",
    "-map",
    "[aout]",
    "-t",
    duration,
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    paths.finalVideo
  );
  run("ffmpeg", args);
}

function measureVolume() {
  run("ffmpeg", ["-i", paths.finalVideo, "-af", "volumedetect", "-f", "null", "-"]);
}

async function main() {
  const manifest = await readManifest();
  await generateNarrationIfNeeded(manifest);
  const readyManifest = await readManifest();
  const missing = missingAssets(readyManifest);
  if (missing.length) failForMissingKey(missing);
  muxFinalVideo(readyManifest);
  measureVolume();
  console.log(`Final video ready: ${paths.finalVideo}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
