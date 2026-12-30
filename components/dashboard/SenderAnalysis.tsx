"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmActionModal from "@/components/dashboard/ConfirmActionModal";
import { extractSenderRows, type SenderRow } from "@/lib/analytics";
import type { EmailSummary } from "@/lib/types";

export { extractSenderRows };
export type { SenderRow };

interface SenderAnalysisProps {
  heavyEmails: EmailSummary[];
  promotionsEmails: EmailSummary[];
  spamEmails: EmailSummary[];
  formatSize: (bytes: number) => string;
  onDeleteEmails: (ids: string[], label: string) => Promise<void>;
}

type SortKey = "size" | "count";

function DomainAvatar({ domain }: { domain: string }) {
  const letter = domain.replace("www.", "")[0]?.toUpperCase() ?? "?";
  const hue =
    domain.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center gs-mono text-[11px] font-semibold flex-shrink-0"
      style={{
        background: `hsl(${hue}deg 20% 14%)`,
        border: `1px solid hsl(${hue}deg 30% 22%)`,
        color: `hsl(${hue}deg 60% 65%)`,
      }}
    >
      {letter}
    </div>
  );
}

function BarFill({ pct, hue }: { pct: number; hue: number }) {
  return (
    <div
      className="w-full h-[2px] rounded-full mt-2"
      style={{ background: "rgba(255,255,255,0.06)" }}
    >
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ background: `hsl(${hue}deg 60% 55%)` }}
      />
    </div>
  );
}

const SOURCE_LABELS: Record<SenderRow["source"], string> = {
  large: "attachments",
  promotions: "promos",
  spam: "spam",
  mixed: "mixed",
};

export default function SenderAnalysis({
  heavyEmails,
  promotionsEmails,
  spamEmails,
  formatSize,
  onDeleteEmails,
}: SenderAnalysisProps) {
  const [sortKey, setSortKey] = useState<SortKey>("size");
  const [deletingDomain, setDeletingDomain] = useState<string | null>(null);
  const [pendingRow, setPendingRow] = useState<SenderRow | null>(null);
  const [expanded, setExpanded] = useState(false);

  const senderRows = useMemo<SenderRow[]>(() => {
    const rows = extractSenderRows(heavyEmails, promotionsEmails, spamEmails);
    if (sortKey === "count") {
      return [...rows].sort((a, b) => b.count - a.count);
    }
    return rows;
  }, [heavyEmails, promotionsEmails, spamEmails, sortKey]);

  const maxSize = Math.max(1, senderRows[0]?.totalSize ?? 1);
  const visible = expanded ? senderRows : senderRows.slice(0, 8);

  const requestDeleteAll = (row: SenderRow) => {
    setPendingRow(row);
  };

  const executeDeleteAll = async () => {
    if (!pendingRow) return;
    const row = pendingRow;

    setDeletingDomain(row.domain);
    try {
      await onDeleteEmails(row.ids, row.domain);
      setPendingRow(null);
    } finally {
      setDeletingDomain(null);
    }
  };

  const totalSenders = senderRows.length;
  const totalEmails = senderRows.reduce((s, r) => s + r.count, 0);
  const totalWaste = senderRows.reduce((s, r) => s + r.totalSize, 0);

  return (
    <>
      <ConfirmActionModal
        open={Boolean(pendingRow)}
        eyebrow="Sender Cleanup"
        title={pendingRow ? `Trash emails from ${pendingRow.domain}?` : ""}
        description="All scanned messages from this sender domain will be moved to Gmail Trash. You can undo right away or restore within 30 days."
        itemCount={pendingRow?.count}
        itemLabel={pendingRow?.count === 1 ? "email" : "emails"}
        estimatedSize={pendingRow ? formatSize(pendingRow.totalSize) : undefined}
        confirmLabel="Trash all from sender"
        tone="danger"
        loading={deletingDomain !== null}
        onConfirm={executeDeleteAll}
        onCancel={() => setPendingRow(null)}
      />

      <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
            Sender breakdown
          </p>
          <h2 className="gs-syne text-3xl font-bold tracking-tight">
            Who&apos;s filling your inbox
          </h2>
        </div>

        {/* Sort toggle */}
        <div className="flex items-center gap-1 border border-white/[0.08] rounded-lg p-1 bg-white/[0.02]">
          {(["size", "count"] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={`gs-mono text-[10px] px-3 py-1.5 rounded-md transition-all ${
                sortKey === key
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-zinc-400"
              }`}
            >
              {key === "size" ? "By size" : "By count"}
            </button>
          ))}
        </div>
      </div>

      {/* Summary strip */}
      <div className="flex gap-6 mb-8 mt-4">
        <div>
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em]">
            Senders
          </p>
          <p className="gs-syne text-2xl font-bold mt-0.5">{totalSenders}</p>
        </div>
        <div className="w-px bg-white/[0.06]" />
        <div>
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em]">
            Emails
          </p>
          <p className="gs-syne text-2xl font-bold mt-0.5">{totalEmails}</p>
        </div>
        <div className="w-px bg-white/[0.06]" />
        <div>
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em]">
            Total waste
          </p>
          <p className="gs-syne text-2xl font-bold mt-0.5">
            {formatSize(totalWaste)}
          </p>
        </div>
      </div>

      {/* Rows */}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {visible.map((row, i) => {
            const hue =
              row.domain.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
              360;
            const pct = Math.round((row.totalSize / maxSize) * 100);
            const isDeleting = deletingDomain === row.domain;

            return (
              <motion.div
                key={row.domain}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
                className="group relative border border-white/[0.05] rounded-2xl px-5 py-4 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.1] transition-all"
              >
                <div className="flex items-center gap-4">
                  <span className="gs-mono text-[11px] text-zinc-400 w-5 text-right flex-shrink-0">
                    {i + 1}
                  </span>

                  <DomainAvatar domain={row.domain} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="gs-mono text-[13px] text-white/80 truncate">
                        {row.displayName}
                      </span>
                      <span
                        className="gs-mono text-[9px] px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{
                          background: `hsl(${hue}deg 20% 14%)`,
                          color: `hsl(${hue}deg 60% 55%)`,
                        }}
                      >
                        {SOURCE_LABELS[row.source]}
                      </span>
                    </div>
                    <BarFill pct={pct} hue={hue} />
                  </div>

                  <div className="text-right flex-shrink-0 hidden sm:block">
                    <p className="gs-mono text-[12px] text-white/70">
                      {formatSize(row.totalSize)}
                    </p>
                    <p className="gs-mono text-[10px] text-zinc-400 mt-0.5">
                      {row.count} email{row.count !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <button
                    onClick={() => requestDeleteAll(row)}
                    disabled={isDeleting}
                    className={`gs-mono text-[10px] px-3 py-1.5 rounded-lg border transition-all flex-shrink-0 ${
                      isDeleting
                        ? "border-white/10 text-zinc-400 cursor-not-allowed"
                        : "border-white/[0.06] text-zinc-500 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 sm:opacity-0 sm:group-hover:opacity-100"
                    }`}
                  >
                    {isDeleting ? "moving..." : "trash all"}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {senderRows.length > 8 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="gs-mono text-[11px] text-zinc-400 hover:text-zinc-400 transition mt-4 w-full text-center py-2"
        >
          {expanded
            ? "↑ Show fewer"
            : `↓ Show ${senderRows.length - 8} more senders`}
        </button>
      )}

      {senderRows.length === 0 && (
        <p className="gs-mono text-[12px] text-zinc-400 text-center py-8">
          No sender data available — run a scan first.
        </p>
      )}
      </div>
    </>
  );
}
