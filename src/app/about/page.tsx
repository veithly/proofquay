import Link from "next/link";
import { ArrowRight, Database, RadioTower, ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";

const steps = [
  {
    title: "Incident manifest",
    body: "The browser sends a structured incident packet with evidence labels, source notes, and field summary. The server canonicalizes the JSON and computes a SHA-256 digest.",
    icon: ShieldCheck,
  },
  {
    title: "Walrus storage",
    body: "The canonical manifest is uploaded to the Walrus testnet publisher for one epoch. The returned blob id and Sui Blob object id become the product receipt.",
    icon: Database,
  },
  {
    title: "Tatum verification",
    body: "The app calls Tatum's Sui RPC for the latest checkpoint and the returned Walrus Blob object. Judges see the object digest, type, epoch fields, and explorer link.",
    icon: RadioTower,
  },
];

export default function AboutPage() {
  return (
    <main data-visual-lane="data-newsroom" data-hero-composition="incident evidence desk" className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-panel/80">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" aria-label="ProofQuay home" className="inline-flex min-h-11 items-center"><Wordmark size="sm" className="h-8 w-auto" /></Link>
          <Link href="/app" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 py-3 text-sm text-muted">Open app</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-2">Architecture</p>
        <h1 className="mt-3 max-w-4xl text-5xl font-black leading-tight tracking-tight">
          ProofQuay is a storage-first verification loop, not a dashboard skin.
        </h1>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="rounded-[1.5rem] border border-border bg-panel p-5">
              <step.icon className="h-7 w-7 text-accent" />
              <h2 className="mt-8 text-xl font-black">{step.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{step.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-[1.5rem] border border-border bg-panel p-5">
          <h2 className="text-2xl font-black">Why this fits the prizes</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <p className="text-sm leading-7 text-muted">
              Walrus is the core product state. Without Walrus, the public receipt cannot retrieve the incident packet and there is no decentralized evidence trail.
            </p>
            <p className="text-sm leading-7 text-muted">
              Tatum is the verification rail. The Sui RPC call reads the live Blob object returned by Walrus and proves the packet reached Sui-backed storage.
            </p>
          </div>
          <Link href="/app" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-background">
            Seal a packet <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
