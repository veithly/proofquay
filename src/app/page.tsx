import Link from "next/link";
import { ArrowRight, DatabaseZap, FileCheck2, RadioTower } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";

export default function Home() {
  return (
    <main
      data-visual-lane="data-newsroom"
      data-hero-composition="incident evidence desk"
      className="min-h-dvh overflow-hidden bg-background text-foreground"
    >
      <section className="surface-grid relative min-h-[88dvh] px-5 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Wordmark size="md" className="h-10 w-auto" />
          <Link
            href="/app"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/70 bg-white px-4 py-3 text-sm font-semibold text-background shadow-[0_12px_40px_rgba(255,255,255,.18)]"
          >
            Open proof desk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-10 py-14 lg:grid-cols-[0.92fr_1.08fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent-2">
              Walrus incident storage · Tatum Sui RPC verification
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-black leading-[0.96] tracking-tight sm:text-7xl">
              Evidence packets that survive the first retelling.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              ProofQuay turns a messy field incident into one verifiable packet:
              Walrus stores the manifest, Tatum RPC proves the returned Sui Blob object,
              and the receipt opens as a public trail.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-background"
              >
                Seal a packet <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-panel/70 px-5 py-3 text-sm font-semibold text-foreground"
              >
                See architecture
              </Link>
            </div>
          </div>

          <div className="glow rounded-[2rem] border border-border bg-panel/90 p-4 shadow-2xl">
            <div className="rounded-[1.4rem] border border-white/10 bg-[#07111f] p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["packet", "3 evidence items", FileCheck2],
                  ["Walrus", "Blob object returned", DatabaseZap],
                  ["Tatum RPC", "checkpoint verified", RadioTower],
                ].map(([label, value, Icon]) => (
                  <div key={String(label)} className="rounded-2xl border border-border bg-background/70 p-4">
                    <Icon className="h-5 w-5 text-accent-2" />
                    <div className="mt-5 text-xs uppercase tracking-[0.24em] text-muted">{String(label)}</div>
                    <div className="mt-2 text-sm font-bold">{String(value)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 p-5">
                <div className="text-xs uppercase tracking-[0.28em] text-accent">Live receipt preview</div>
                <div className="mt-4 grid gap-3 font-mono text-xs text-blue-100">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">walrus.blob_id</span>
                    <span>bafykbzace...quay</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">sui.object</span>
                    <span>0x9a42...e31c</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">tatum.checkpoint</span>
                    <span>342,534,553</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_.7fr]">
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="text-sm font-bold">Proof trail</div>
                  <div className="mt-3 h-2 rounded-full bg-accent" />
                  <div className="mt-2 h-2 w-4/5 rounded-full bg-accent-2" />
                  <div className="mt-2 h-2 w-2/3 rounded-full bg-white/50" />
                </div>
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="text-xs uppercase tracking-[0.2em] text-muted">status</div>
                  <div className="mt-5 text-2xl font-black text-emerald-300">Verified</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
