"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  size: number;
}

interface SenderAnalysisProps {
  heavyEmails: Email[];
  promotionsEmails: Email[];
  spamEmails: Email[];
  formatSize: (bytes: number) => string;
  onDeleteEmails: (ids: string[], label: string) => Promise<void>;
}

interface SenderRow {
  domain: string;
  displayName: string;
  count: number;
  totalSize: number;
  ids: string[];
  source: "large" | "promotions" | "spam" | "mixed";
}

type SortKey = "size" | "count";

function DomainAvatar({ domain }: { domain: string }) {
  const letter = domain.replace("www.", "")[0]?.toUpperCase() ?? "?";
  // deterministic hue from domain string
  const hue = domain.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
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
    <div className="w-full h-[2px] rounded-full mt-2" style={{ background: "rgba(255,255,255,0.06)" }}>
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
  const [deletedDomains, setDeletedDomains] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState(false);

  const senderRows = useMemo<SenderRow[]>(() => {
    const map = new Map<string, SenderRow>();

    const processEmails = (emails: Email[], source: "large" | "promotions" | "spam") => {
      for (const email of emails) {
        const raw = email.from || "unknown";
        // extract domain: "Name <user@domain.com>" or "user@domain.com"
        const emailMatch = raw.match(/@([\w.-]+)/);
        const domain = emailMatch ? emailMatch[1].toLowerCase() : raw.toLowerCase().slice(0, 20);

        if (map.has(domain)) {
          const row = map.get(domain)!;
          row.count++;
          row.totalSize += email.size;
          row.ids.push(email.id);
          if (row.source !== source) row.source = "mixed";
        } else {
          map.set(domain, {
            domain,
            displayName: domain.replace(/^(mail\.|newsletter\.|noreply\.|notifications?\.)/, ""),
            count: 1,
            totalSize: email.size,
            ids: [email.id],
            source,
          });
        }
      }
    };

    processEmails(heavyEmails, "large");
    processEmails(promotionsEmails, "promotions");
    processEmails(spamEmails, "spam");

    return [...map.values()]
      .filter((r) => !deletedDomains.has(r.domain))
      .sort((a, b) => (sortKey === "size" ? b.totalSize - a.totalSize : b.count - a.count));
  }, [heavyEmails, promotionsEmails, spamEmails, sortKey, deletedDomains]);

  const maxSize = senderRows[0]?.totalSize ?? 1;

  const visible = expanded ? senderRows : senderRows.slice(0, 8);

  const handleDeleteAll = async (row: SenderRow) => {
    const confirmed = confirm(
      `Move all ${row.count} emails from ${row.domain} to trash?\n\nThis will free ${formatSize(row.totalSize)}.`
    );
    if (!confirmed) return;

    setDeletingDomain(row.domain);
    try {
      await onDeleteEmails(row.ids, row.domain);
      setDeletedDomains((prev) => new Set([...prev, row.domain]));
    } finally {
      setDeletingDomain(null);
    }
  };

  const totalSenders = senderRows.length;
  const totalEmails = senderRows.reduce((s, r) => s + r.count, 0);
  const totalWaste = senderRows.reduce((s, r) => s + r.totalSize, 0);

  return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600 mb-3">
            Sender breakdown
          </p>
          <h2 className="gs-syne text-3xl font-bold tracking-tight">Who's filling your inbox</h2>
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
                  : "text-zinc-600 hover:text-zinc-400"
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
          <p className="gs-mono text-[10px] text-zinc-600 uppercase tracking-[0.2em]">Senders</p>
          <p className="gs-syne text-2xl font-bold mt-0.5">{totalSenders}</p>
        </div>
        <div className="w-px bg-white/[0.06]" />
        <div>
          <p className="gs-mono text-[10px] text-zinc-600 uppercase tracking-[0.2em]">Emails</p>
          <p className="gs-syne text-2xl font-bold mt-0.5">{totalEmails}</p>
        </div>
        <div className="w-px bg-white/[0.06]" />
        <div>
          <p className="gs-mono text-[10px] text-zinc-600 uppercase tracking-[0.2em]">Total waste</p>
          <p className="gs-syne text-2xl font-bold mt-0.5">{formatSize(totalWaste)}</p>
        </div>
      </div>

      {/* Rows */}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {visible.map((row, i) => {
            const hue = row.domain.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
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
                  {/* Rank */}
                  <span className="gs-mono text-[11px] text-zinc-700 w-5 text-right flex-shrink-0">
                    {i + 1}
                  </span>

                  {/* Avatar */}
                  <DomainAvatar domain={row.domain} />

                  {/* Domain + bar */}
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

                  {/* Stats */}
                  <div className="text-right flex-shrink-0 hidden sm:block">
                    <p className="gs-mono text-[12px] text-white/70">{formatSize(row.totalSize)}</p>
                    <p className="gs-mono text-[10px] text-zinc-600 mt-0.5">
                      {row.count} email{row.count !== 1 ? "s" : ""}
                    </p>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDeleteAll(row)}
                    disabled={isDeleting}
                    className={`gs-mono text-[10px] px-3 py-1.5 rounded-lg border transition-all flex-shrink-0
                      ${isDeleting
                        ? "border-white/10 text-zinc-700 cursor-not-allowed"
                        : "border-white/[0.06] text-zinc-600 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 opacity-0 group-hover:opacity-100"
                      }`}
                  >
                    {isDeleting ? "moving..." : `trash all`}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Show more / less */}
      {senderRows.length > 8 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="gs-mono text-[11px] text-zinc-600 hover:text-zinc-400 transition mt-4 w-full text-center py-2"
        >
          {expanded
            ? "↑ Show fewer"
            : `↓ Show ${senderRows.length - 8} more senders`}
        </button>
      )}

      {senderRows.length === 0 && (
        <p className="gs-mono text-[12px] text-zinc-700 text-center py-8">
          No sender data available — run a scan first.
        </p>
      )}
    </div>
  );
}