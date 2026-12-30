"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generateDemoAiAgentPlan,
  splitDuplicateGroup,
} from "@/lib/demo-data";
import type {
  AICleanupItem,
  AICleanupPlan,
  DriveFileItem,
  DuplicateGroup,
  EmailSummary,
} from "@/lib/types";

type Props = {
  usedPercentage: number;
  totalUsed: number;
  totalLimit: number;
  driveFiles: DriveFileItem[];
  duplicateFiles: DuplicateGroup[];
  heavyEmails: EmailSummary[];
  promotionsEmails: EmailSummary[];
  spamEmails: EmailSummary[];
  formatSize: (bytes: number) => string;
  isDemo?: boolean;
  onExecutePlan: (
    items: AICleanupItem[],
    planTitle: string
  ) => Promise<{ freed: number; count: number }>;
};

const RISK_STYLES = {
  zero: {
    label: "Zero Risk",
    badge: "bg-emerald-500/15 border-emerald-400/35 text-emerald-300",
  },
  low: {
    label: "Low Risk",
    badge: "bg-indigo-500/15 border-indigo-400/35 text-indigo-200",
  },
  moderate: {
    label: "Review Items",
    badge: "bg-amber-500/15 border-amber-400/35 text-amber-300",
  },
  review: {
    label: "Review",
    badge: "bg-amber-500/15 border-amber-400/35 text-amber-300",
  },
} as const;

const GOAL_PRESETS = [
  "Get me under 60% safely",
  "Clean MD5 dupes & 30d+ promos",
  "Free 2 GB without touching PDFs",
  "Trash emails from my top sender",
];

export default function AIStorageAdvisor({
  usedPercentage,
  totalUsed,
  totalLimit,
  driveFiles,
  duplicateFiles,
  heavyEmails,
  promotionsEmails,
  spamEmails,
  formatSize,
  isDemo = false,
  onExecutePlan,
}: Props) {
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assistantMessage, setAssistantMessage] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<AICleanupPlan | null>(null);
  const [checkedKeys, setCheckedKeys] = useState<Set<string>>(new Set());
  const [executedSummary, setExecutedSummary] = useState<string | null>(null);

  // Build verified candidate catalog sent to /api/ghostspace-ai in live mode
  const catalog = useMemo(() => {
    const entries: Array<{
      id: string;
      kind: "drive" | "gmail";
      label: string;
      detail: string;
      size: number;
      defaultRisk: "zero" | "low" | "review";
      tags: string[];
    }> = [];

    const dupeExtraIds = new Set<string>();
    for (const g of duplicateFiles) {
      const { original, extras } = splitDuplicateGroup(g);
      for (const extra of extras) {
        dupeExtraIds.add(extra.id);
        entries.push({
          id: extra.id,
          kind: "drive",
          label: extra.name,
          detail: `Exact MD5 copy of ${original.name}`,
          size: extra.size,
          defaultRisk: "zero",
          tags: ["duplicate", "md5", extra.mimeType],
        });
      }
    }

    for (const f of driveFiles.slice(0, 15)) {
      if (dupeExtraIds.has(f.id)) continue;
      entries.push({
        id: f.id,
        kind: "drive",
        label: f.name,
        detail: `Drive · ${f.mimeType}`,
        size: f.size,
        defaultRisk: "review",
        tags: ["drive", f.mimeType],
      });
    }

    for (const e of spamEmails.slice(0, 10)) {
      entries.push({
        id: e.id,
        kind: "gmail",
        label: e.subject,
        detail: `Spam · ${e.fromEmail}`,
        size: e.size,
        defaultRisk: "zero",
        tags: ["spam", e.fromEmail],
      });
    }

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    for (const e of promotionsEmails.slice(0, 15)) {
      const isOld = new Date(e.isoDate || e.date).getTime() < thirtyDaysAgo;
      entries.push({
        id: e.id,
        kind: "gmail",
        label: e.subject,
        detail: `${isOld ? "Promo (30d+)" : "Promo"} · ${e.fromEmail}`,
        size: e.size,
        defaultRisk: isOld ? "low" : "review",
        tags: ["promotions", isOld ? "old-30d" : "recent", e.fromEmail],
      });
    }

    for (const e of heavyEmails.slice(0, 15)) {
      entries.push({
        id: e.id,
        kind: "gmail",
        label: e.subject,
        detail: `Heavy · ${e.fromEmail}`,
        size: e.size,
        defaultRisk: "review",
        tags: ["heavy-attachment", e.fromEmail],
      });
    }

    return entries;
  }, [duplicateFiles, driveFiles, spamEmails, promotionsEmails, heavyEmails]);

  const buildPlan = async (overrideGoal?: string) => {
    const promptText = (overrideGoal ?? goal).trim();
    if (!promptText || loading || executing) return;

    setLoading(true);
    setError(null);
    setExecutedSummary(null);
    if (overrideGoal) setGoal(overrideGoal);

    try {
      if (isDemo) {
        await new Promise((r) => setTimeout(r, 420));
        const result = generateDemoAiAgentPlan(promptText, {
          usedPercentage,
          totalUsed,
          totalLimit,
          duplicateFiles,
          driveFiles,
          heavyEmails,
          promotionsEmails,
          spamEmails,
          formatSize,
        });

        setAssistantMessage(result.message);
        setActivePlan(result.plan);
        setCheckedKeys(
          new Set(
            (result.plan?.items ?? []).map((i) => `${i.kind}:${i.id}`)
          )
        );
        return;
      }

      const res = await fetch("/api/ghostspace-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: promptText,
          usedPercentage,
          totalUsed,
          totalLimit,
          catalog,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate cleanup plan");
      }

      setAssistantMessage(data.message || null);
      const plan: AICleanupPlan | null = data.plan ?? null;
      setActivePlan(plan);
      setCheckedKeys(
        new Set((plan?.items ?? []).map((i) => `${i.kind}:${i.id}`))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to contact GhostSpace AI"
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (key: string) => {
    setCheckedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const selectedItems = useMemo(() => {
    if (!activePlan) return [];
    return activePlan.items.filter((item) =>
      checkedKeys.has(`${item.kind}:${item.id}`)
    );
  }, [activePlan, checkedKeys]);

  const selectedBytes = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.size, 0),
    [selectedItems]
  );

  const handleApproveAndExecute = async () => {
    if (!activePlan || selectedItems.length === 0 || executing) return;

    setExecuting(true);
    setError(null);
    try {
      const { freed, count } = await onExecutePlan(
        selectedItems,
        activePlan.title
      );
      setExecutedSummary(
        `Moved ${count} item${count !== 1 ? "s" : ""} to 30-day Trash · Reclaimed ${formatSize(freed)}`
      );
      setActivePlan(null);
      setCheckedKeys(new Set());
      setGoal("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to execute cleanup plan"
      );
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="relative border border-indigo-400/20 rounded-3xl p-6 bg-[#0f0f17] flex flex-col overflow-hidden">
      {/* Subtle indigo top sheen */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-6 right-6 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(165,180,252,0.5), transparent)",
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-indigo-400">✦</span>
          <p className="gs-mono text-[10px] uppercase tracking-[0.22em] text-indigo-300">
            AI Cleanup Autopilot
          </p>
        </div>
        <span className="gs-mono text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200">
          Plan → Execute
        </span>
      </div>

      <h3 className="gs-syne text-xl font-bold text-white">
        Tell GhostSpace what to clean
      </h3>
      <p className="text-xs text-zinc-400 mt-1 mb-4 leading-relaxed">
        Generates a verifiable Drive + Gmail cleanup plan you review and execute
        in one click.
      </p>

      {/* Goal Input */}
      <div className="flex gap-2">
        <input
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              buildPlan();
            }
          }}
          placeholder="e.g. Free 2 GB without touching PDFs…"
          className="flex-1 min-w-0 bg-black/45 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-indigo-400/60 transition"
        />
        <button
          onClick={() => buildPlan()}
          disabled={loading || executing || !goal.trim()}
          className="gs-mono text-[11px] px-4 py-2.5 rounded-xl bg-indigo-500 text-white font-medium hover:bg-indigo-400 disabled:opacity-40 transition flex-shrink-0"
        >
          {loading ? "…" : "Plan →"}
        </button>
      </div>

      {/* 1-Click Goal Presets */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {GOAL_PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => buildPlan(preset)}
            disabled={loading || executing}
            className="gs-mono text-[10px] px-2.5 py-1 rounded-full border border-white/12 bg-white/[0.03] text-zinc-300 hover:border-indigo-400/50 hover:text-white transition disabled:opacity-40"
          >
            {preset}
          </button>
        ))}
      </div>

      {error && (
        <p className="gs-mono text-[11px] text-red-400 mt-4">{error}</p>
      )}

      {/* Executed Confirmation Banner */}
      <AnimatePresence>
        {executedSummary && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4"
          >
            <p className="gs-mono text-xs text-emerald-300 font-medium">
              ✓ Plan executed
            </p>
            <p className="gs-mono text-[11px] text-zinc-200 mt-1">
              {executedSummary}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thinking State */}
      {loading && (
        <div className="mt-5 rounded-2xl border border-indigo-400/20 bg-black/30 p-4 flex items-center gap-3">
          <div className="flex gap-1">
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                transition={{ duration: 0.85, repeat: Infinity, delay: d * 0.15 }}
                className="w-1.5 h-1.5 rounded-full bg-indigo-400"
              />
            ))}
          </div>
          <span className="gs-mono text-[11px] text-indigo-200">
            Auditing MD5 dupes, Drive files &amp; senders…
          </span>
        </div>
      )}

      {/* Assistant Explanation */}
      {assistantMessage && !loading && (
        <p className="text-xs text-zinc-300 leading-relaxed mt-5">
          {assistantMessage.replace(/\*\*/g, "")}
        </p>
      )}

      {/* Executable Cleanup Plan Card */}
      <AnimatePresence>
        {activePlan && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 rounded-2xl border border-indigo-400/30 bg-[#0a0a10] overflow-hidden"
          >
            {/* Plan Header */}
            <div className="px-4 py-3.5 border-b border-white/[0.08] bg-indigo-500/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-white truncate">
                    {activePlan.title}
                  </p>
                  <span
                    className={`gs-mono text-[9px] px-2 py-0.5 rounded-full border ${
                      RISK_STYLES[activePlan.riskLevel].badge
                    }`}
                  >
                    {RISK_STYLES[activePlan.riskLevel].label}
                  </span>
                </div>
                <p className="gs-mono text-[10px] text-zinc-400 mt-0.5">
                  {selectedItems.length} of {activePlan.items.length} selected ·{" "}
                  <strong className="text-indigo-200">
                    {formatSize(selectedBytes)}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setActivePlan(null);
                  setAssistantMessage(null);
                }}
                className="gs-mono text-[10px] text-zinc-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>

            {/* Checkable Items List */}
            <div className="max-h-[260px] overflow-y-auto divide-y divide-white/[0.06]">
              {activePlan.items.map((item) => {
                const key = `${item.kind}:${item.id}`;
                const checked = checkedKeys.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleItem(key)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition ${
                      checked
                        ? "bg-indigo-500/[0.05] hover:bg-indigo-500/[0.09]"
                        : "opacity-50 hover:opacity-80"
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition ${
                        checked
                          ? "bg-indigo-500 border-indigo-400"
                          : "border-white/25"
                      }`}
                    >
                      {checked && (
                        <svg width="9" height="7" viewBox="0 0 10 8" fill="none">
                          <path
                            d="M1 4l3 3L9 1"
                            stroke="#fff"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="gs-mono text-[8px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-zinc-200">
                          {item.kind}
                        </span>
                        <p className="text-xs font-medium text-white truncate max-w-[200px]">
                          {item.label}
                        </p>
                      </div>
                      <p className="gs-mono text-[10px] text-zinc-400 mt-0.5 truncate">
                        {item.reason}
                      </p>
                    </div>

                    <span className="gs-mono text-[11px] text-white font-medium flex-shrink-0">
                      {formatSize(item.size)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Approve & Execute Bar */}
            <div className="p-3.5 border-t border-white/[0.08] bg-black/40">
              <button
                onClick={handleApproveAndExecute}
                disabled={executing || selectedItems.length === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 disabled:opacity-40 transition"
              >
                {executing
                  ? "Moving selected items to Trash…"
                  : `Approve & Move ${selectedItems.length} Items to 30-Day Trash (${formatSize(selectedBytes)}) →`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
