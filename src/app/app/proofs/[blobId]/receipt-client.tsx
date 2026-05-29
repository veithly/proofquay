"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink, FileCheck2, Loader2 } from "lucide-react";
import type { ProofReceipt } from "@/lib/proofquay";
import { objectExplorerUrl, shortId } from "@/lib/proofquay";
import { Wordmark } from "@/components/brand/logo";

type Manifest = {
  schema: string;
  packet: {
    title: string;
    location: string;
    steward: string;
    summary: string;
    evidence: Array<{ id: string; label: string; source: string; content: string; kind: string }>;
  };
  createdAt: string;
};

export function ReceiptClient({ blobId }: { blobId: string }) {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [receipt, setReceipt] = useState<ProofReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("proofquay.receipts") || "[]") as ProofReceipt[];
    setReceipt(stored.find((item) => item.walrus.blobId === blobId) ?? null);
    fetch(`/api/walrus/blob/${encodeURIComponent(blobId)}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
        return res.json();
      })
      .then(setManifest)
      .catch((err) => setError(String((err as Error).message ?? err)));
  }, [blobId]);

  const objectId = receipt?.walrus.blobObjectId;

  return (
    <main data-visual-lane="data-newsroom" data-hero-composition="incident evidence desk" className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-panel/80">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/"><Wordmark size="sm" className="h-8 w-auto" /></Link>
          <Link className="rounded-full border border-border px-3 py-2 text-sm text-muted" href="/app">Compose</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="rounded-[1.5rem] border border-border bg-panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-2">Public receipt</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">{manifest?.packet.title ?? "Loading Walrus packet"}</h1>
          <p className="mt-4 text-muted">{manifest?.packet.summary ?? "Reading the manifest from the Walrus aggregator."}</p>
          <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-background p-4 font-mono text-xs">
            <div className="flex justify-between gap-4"><span className="text-muted">blob</span><span>{shortId(blobId)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted">schema</span><span>{manifest?.schema ?? "pending"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted">created</span><span>{manifest?.createdAt ? new Date(manifest.createdAt).toLocaleString() : "pending"}</span></div>
            {objectId && <div className="flex justify-between gap-4"><span className="text-muted">object</span><span>{shortId(objectId)}</span></div>}
          </div>
          {objectId && (
            <a
              href={objectExplorerUrl(objectId)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-background"
            >
              Open Sui object <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {error && <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-red-200">{error}</p>}
        </div>

        <div className="rounded-[1.5rem] border border-border bg-panel p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-accent">
            {manifest ? <FileCheck2 className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
            Evidence manifest
          </div>
          <div className="mt-5 grid gap-3">
            {manifest?.packet.evidence.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border bg-background/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-black">{item.label}</h2>
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-blue-200">{item.kind}</span>
                </div>
                <p className="mt-2 text-sm text-muted">{item.source}</p>
                <p className="mt-3 text-sm leading-6">{item.content}</p>
              </div>
            )) ?? (
              <div className="rounded-2xl border border-border bg-background/70 p-5 text-sm text-muted">
                Loading packet contents from Walrus.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
