"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Archive, ArrowRight, DatabaseZap } from "lucide-react";
import type { ProofReceipt } from "@/lib/proofquay";
import { shortId } from "@/lib/proofquay";
import { Wordmark } from "@/components/brand/logo";

export default function ProofFeed() {
  const [receipts, setReceipts] = useState<ProofReceipt[]>([]);

  useEffect(() => {
    setReceipts(JSON.parse(localStorage.getItem("proofquay.receipts") || "[]") as ProofReceipt[]);
  }, []);

  return (
    <main data-visual-lane="data-newsroom" data-hero-composition="incident evidence desk" className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-panel/80">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" aria-label="ProofQuay home" className="inline-flex min-h-11 items-center"><Wordmark size="sm" className="h-8 w-auto" /></Link>
          <Link className="inline-flex min-h-11 items-center rounded-full border border-border px-4 py-3 text-sm text-muted" href="/app">Compose</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-8">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-2">Receipt feed</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">Locally saved proof packets</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Each row is a Walrus packet produced from this browser. The receipt page can also be opened directly by blob id.
        </p>

        <div className="mt-6 grid gap-4">
          {receipts.length === 0 ? (
            <div className="rounded-[1.5rem] border border-border bg-panel p-8 text-center">
              <Archive className="mx-auto h-9 w-9 text-accent" />
              <p className="mt-4 font-bold">No packets saved in this browser yet.</p>
              <Link href="/app" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-background">
                Seal the first packet <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            receipts.map((receipt) => (
              <Link
                key={`${receipt.walrus.blobId}-${receipt.sealedAt}`}
                href={receipt.links.receiptPath}
                className="grid gap-3 rounded-[1.25rem] border border-border bg-panel p-5 transition hover:border-accent/60 lg:grid-cols-[1fr_.45fr_.3fr]"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-accent">
                    <DatabaseZap className="h-4 w-4" /> Walrus packet
                  </div>
                  <div className="mt-2 text-xl font-black">{receipt.packet.title}</div>
                  <div className="mt-1 text-sm text-muted">{receipt.packet.location}</div>
                </div>
                <div className="font-mono text-xs text-blue-100">
                  <div>blob {shortId(receipt.walrus.blobId)}</div>
                  <div className="mt-2">object {shortId(receipt.walrus.blobObjectId)}</div>
                </div>
                <div className="text-sm text-muted lg:text-right">
                  checkpoint
                  <div className="font-mono text-foreground">{Number(receipt.tatum.checkpoint).toLocaleString()}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
