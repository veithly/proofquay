"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Database, FileText, Loader2, RadioTower, ShieldCheck } from "lucide-react";
import { DEFAULT_PACKET, type IncidentPacket, type ProofReceipt, shortId } from "@/lib/proofquay";
import { Wordmark } from "@/components/brand/logo";

type Status = {
  ok: boolean;
  checkpoint?: string;
  chainId?: string;
  referenceGasPrice?: string;
  apiKeyConfigured?: boolean;
};

export default function ProofDesk() {
  const [packet, setPacket] = useState<IncidentPacket>(DEFAULT_PACKET);
  const [status, setStatus] = useState<Status | null>(null);
  const [receipt, setReceipt] = useState<ProofReceipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/tatum/status", { cache: "no-store" })
      .then((r) => r.json())
      .then(setStatus)
      .catch((err) => setStatus({ ok: false, checkpoint: String(err) }));
  }, []);

  const evidenceCount = packet.evidence.length;
  const manifestFacts = useMemo(
    () => [
      ["Schema", "proofquay.incident.v1"],
      ["Title", packet.title],
      ["Location", packet.location],
      ["Steward", packet.steward],
      ["Evidence items", `${packet.evidence.length}`],
      ["Urgency", packet.urgency],
      ["Summary digest source", packet.summary],
    ],
    [packet],
  );

  async function sealPacket() {
    setBusy(true);
    setError(null);
    setReceipt(null);
    try {
      const res = await fetch("/api/proofs/seal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(packet),
      });
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || `HTTP ${res.status}`);
      setReceipt(json as ProofReceipt);
      const stored = JSON.parse(localStorage.getItem("proofquay.receipts") || "[]") as ProofReceipt[];
      localStorage.setItem("proofquay.receipts", JSON.stringify([json, ...stored].slice(0, 12)));
    } catch (err) {
      setError(String((err as Error).message ?? err));
    } finally {
      setBusy(false);
    }
  }

  function updateEvidence(id: string, field: "content" | "source", value: string) {
    setPacket((current) => ({
      ...current,
      evidence: current.evidence.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  }

  return (
    <main
      data-visual-lane="data-newsroom"
      data-hero-composition="incident evidence desk"
      className="min-h-dvh bg-background text-foreground"
    >
      <header className="border-b border-border bg-panel/80">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link href="/" aria-label="ProofQuay home" className="flex min-h-11 items-center gap-3">
            <Wordmark size="sm" className="h-8 w-auto" />
            <span className="hidden rounded-full border border-accent/40 bg-accent/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-blue-200 sm:inline-flex">
              proof desk
            </span>
          </Link>
          <div className="flex gap-2 text-sm">
            <Link className="inline-flex min-h-11 items-center rounded-full border border-border px-4 py-3 text-muted" href="/app/feed">
              Feed
            </Link>
            <Link className="inline-flex min-h-11 items-center rounded-full border border-border px-4 py-3 text-muted" href="/about">
              Architecture
            </Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 lg:grid-cols-[1.05fr_.95fr]">
        <div className="rounded-[1.5rem] border border-border bg-panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-2">Incident packet</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight">Assemble the packet, then seal it.</h1>
            </div>
            <StatusPill status={status} />
          </div>

          <div className="mt-5 grid gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted sm:grid-cols-3">
            {["stage 1 compose", "stage 2 seal", "stage 3 receipt"].map((stage, index) => (
              <div key={stage} className="rounded-xl border border-border bg-background/70 px-3 py-3">
                <span className={index === 0 || receipt ? "text-accent-2" : "text-muted"}>{stage}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Field label="Incident title" value={packet.title} onChange={(value) => setPacket({ ...packet, title: value })} />
            <Field label="Location" value={packet.location} onChange={(value) => setPacket({ ...packet, location: value })} />
            <Field label="Steward" value={packet.steward} onChange={(value) => setPacket({ ...packet, steward: value })} />
            <label className="grid gap-2 text-sm font-semibold">
              Urgency
              <select
                className="rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground"
                value={packet.urgency}
                onChange={(event) => setPacket({ ...packet, urgency: event.target.value as IncidentPacket["urgency"] })}
              >
                <option value="routine">routine</option>
                <option value="escalated">escalated</option>
                <option value="critical">critical</option>
              </select>
            </label>
          </div>

          <label className="mt-3 grid gap-2 text-sm font-semibold">
            Field summary
            <textarea
              aria-label="Field summary"
              rows={6}
              className="min-h-40 overflow-hidden rounded-xl border border-border bg-background px-3 py-3 text-sm leading-6 text-foreground"
              value={packet.summary}
              onChange={(event) => setPacket({ ...packet, summary: event.target.value })}
            />
          </label>

          <div className="mt-5 grid gap-3">
            {packet.evidence.map((item, index) => (
              <div key={item.id} className="rounded-2xl border border-border bg-background/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-muted">Evidence {index + 1}</div>
                    <div className="mt-1 font-bold">{item.label}</div>
                  </div>
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-blue-200">
                    {item.kind}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[.75fr_1.25fr]">
                  <input
                    className="rounded-xl border border-border bg-panel px-3 py-3 text-sm"
                    value={item.source}
                    onChange={(event) => updateEvidence(item.id, "source", event.target.value)}
                    aria-label={`${item.label} source`}
                  />
                  <input
                    className="rounded-xl border border-border bg-panel px-3 py-3 text-sm"
                    value={item.content}
                    onChange={(event) => updateEvidence(item.id, "content", event.target.value)}
                    aria-label={`${item.label} content`}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={sealPacket}
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-black text-background disabled:cursor-wait disabled:opacity-70"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {busy ? "Storing on Walrus and verifying with Tatum RPC" : `Seal ${evidenceCount} evidence items`}
          </button>
          {error && <p className="mt-3 rounded-xl border border-danger/50 bg-danger/10 p-3 text-sm text-red-200">{error}</p>}
        </div>

        <aside className="grid gap-5">
          <div className="rounded-[1.5rem] border border-border bg-panel p-5">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent">Manifest preview</p>
            <dl className="mt-4 grid gap-3 rounded-2xl border border-border bg-background p-4 text-xs leading-5 text-blue-100">
              {manifestFacts.map(([label, value]) => (
                <div key={label} className="grid gap-1 border-b border-border/70 pb-3 last:border-b-0 last:pb-0">
                  <dt className="font-bold uppercase tracking-[0.22em] text-accent-2">{label}</dt>
                  <dd className="break-words text-sm leading-6 text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ReceiptPanel receipt={receipt} />
        </aside>
      </section>
    </main>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <input
        className="rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function StatusPill({ status }: { status: Status | null }) {
  if (!status) return <span className="rounded-full border border-border px-3 py-2 text-xs text-muted">Checking Tatum RPC</span>;
  if (!status.ok) return <span className="rounded-full border border-danger/50 bg-danger/10 px-3 py-2 text-xs text-red-200">Tatum RPC issue</span>;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-200">
      <RadioTower className="h-3.5 w-3.5" />
      checkpoint {Number(status.checkpoint).toLocaleString()}
    </span>
  );
}

function ReceiptPanel({ receipt }: { receipt: ProofReceipt | null }) {
  if (!receipt) {
    return (
      <div className="rounded-[1.5rem] border border-border bg-panel p-5">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-2">Receipt output</p>
        <div className="mt-4 grid gap-3">
          {[
            ["Walrus blob id", Database],
            ["Sui object digest", FileText],
            ["Tatum checkpoint", RadioTower],
          ].map(([label, Icon]) => (
            <div key={String(label)} className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-4 text-sm text-muted">
              <Icon className="h-4 w-4 text-accent" />
              {String(label)} appears after sealing
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-emerald-400/30 bg-emerald-400/10 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-200">Packet sealed</p>
        <CheckCircle2 className="h-5 w-5 text-emerald-200" />
      </div>
      <dl className="mt-4 grid gap-3 text-sm">
        <ReceiptRow label="Blob id" value={shortId(receipt.walrus.blobId)} />
        <ReceiptRow label="Object" value={shortId(receipt.walrus.blobObjectId)} />
        <ReceiptRow label="Checkpoint" value={Number(receipt.tatum.checkpoint).toLocaleString()} />
        <ReceiptRow label="SHA-256" value={shortId(receipt.packetSha256, 10, 8)} />
      </dl>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Link href={receipt.links.receiptPath} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-300 px-4 py-3 text-sm font-black text-background">
          Open receipt <ArrowRight className="h-4 w-4" />
        </Link>
        <a href={receipt.links.objectExplorer} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-xl border border-emerald-300/40 px-4 py-3 text-sm font-bold text-emerald-100">
          Sui object
        </a>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 rounded-xl border border-emerald-300/20 bg-background/60 px-3 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-emerald-100">{value}</dd>
    </div>
  );
}
