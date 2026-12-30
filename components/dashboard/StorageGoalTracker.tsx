"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { EmailSummary } from "@/lib/types";

type SafetyLevel = "safe" | "caution" | "aggressive";

interface NukeMode {
  id: string;
  label: string;
  description: string;
  safetyLevel: SafetyLevel;
  estimatedFree: number;
  emails: EmailSummary[];
}

interface StorageGoalTrackerProps {
  totalUsed: number;
  totalLimit: number;
  targetPercent: number;
  freedBytes: number;
  formatSize: (bytes: number) => string;
  heavyEmails: EmailSummary[];
  promotionsEmails: EmailSummary[];
  spamEmails: EmailSummary[];
  isDemo?: boolean;
  onNukeComplete: (freedNow: number, trashedIds: string[]) => void;
}

const SAFETY_COLORS: Record<
  SafetyLevel,
  { bg: string; border: string; text: string; label: string }
> = {
  safe: {
    bg: "rgba(34,197,94,0.08)",
    border: "rgba(34,197,94,0.2)",
    text: "#4ade80",
    label: "Safe",
  },
  caution: {
    bg: "rgba(234,179,8,0.08)",
    border: "rgba(234,179,8,0.2)",
    text: "#facc15",
    label: "Caution",
  },
  aggressive: {
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    text: "#f87171",
    label: "Aggressive",
  },
};

function AnimatedBytes({
  value,
  formatSize,
}: {
  value: number;
  formatSize: (n: number) => string;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const diff = end - start;
    const duration = 800;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + diff * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span>{formatSize(display)}</span>;
}

function NukeConfirmModal({
  mode,
  onConfirm,
  onCancel,
  isRunning,
  progress,
  formatSize,
}: {
  mode: NukeMode;
  onConfirm: () => void;
  onCancel: () => void;
  isRunning: boolean;
  progress: { done: number; total: number };
  formatSize: (n: number) => string;
}) {
  const pct =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  const colors = SAFETY_COLORS[mode.safetyLevel];

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(4,4,8,0.82)", backdropFilter: "blur(8px)" }}
      onClick={!isRunning ? onCancel : undefined}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[340px] sm:max-w-[380px] max-h-[85vh] overflow-y-auto rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: "#0e0e14", borderColor: colors.border }}
        onClick={(e) => e.stopPropagation()}
      >
        {!isRunning ? (
          <>
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: colors.text }}
              />
              <span
                className="gs-mono text-[9px] uppercase tracking-[0.22em]"
                style={{ color: colors.text }}
              >
                {colors.label}
              </span>
            </div>

            <h3 className="gs-syne text-lg sm:text-xl font-bold mb-1.5 text-white">
              {mode.label}
            </h3>
            <p className="gs-mono text-[11px] text-zinc-400 mb-4 leading-relaxed">
              {mode.description}
            </p>

            <div className="border border-white/[0.08] rounded-xl px-3.5 py-2.5 mb-3 bg-black/40 space-y-1.5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="gs-mono text-zinc-400">Emails affected</span>
                <span className="gs-mono text-white font-medium">
                  {mode.emails.length}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="gs-mono text-zinc-400">Recovery</span>
                <span className="gs-mono text-white font-semibold">
                  {formatSize(mode.estimatedFree)}
                </span>
              </div>
            </div>

            <p className="gs-mono text-[10px] text-zinc-500 mb-4">
              Moves to 30-day Trash · Reversible anytime.
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={onCancel}
                className="flex-1 gs-mono text-[11px] py-2.5 border border-white/15 rounded-xl text-zinc-300 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 gs-mono text-[11px] py-2.5 rounded-xl font-semibold transition"
                style={{
                  background: colors.border,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                }}
              >
                Move to Trash
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <p className="gs-mono text-[11px] text-zinc-400 mb-5">
              Moving emails to trash...
            </p>

            <div className="relative mb-3">
              <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: colors.text }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            <p className="gs-mono text-[11px] text-zinc-400">
              {progress.done} / {progress.total} emails
            </p>
            <p
              className="gs-syne text-2xl font-bold mt-3"
              style={{ color: colors.text }}
            >
              {pct}%
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>,
    document.body
  );
}

export default function StorageGoalTracker({
  totalUsed,
  totalLimit,
  targetPercent,
  freedBytes,
  formatSize,
  heavyEmails,
  promotionsEmails,
  spamEmails,
  isDemo = false,
  onNukeComplete,
}: StorageGoalTrackerProps) {
  const [activeMode, setActiveMode] = useState<NukeMode | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const currentUsed = Math.max(0, totalUsed - freedBytes);
  const currentPct = totalLimit > 0 ? (currentUsed / totalLimit) * 100 : 0;

  const targetBytes = (targetPercent / 100) * totalLimit;
  const bytesToFree = Math.max(0, currentUsed - targetBytes);
  const goalReached = totalLimit > 0 && currentUsed <= targetBytes;

  // Build cleanup modes from scanned emails
  const thirtyDaysAgoMs = Date.now() - 30 * 24 * 60 * 60 * 1000;

  const oldPromotions = promotionsEmails.filter((e) => {
    const ts = new Date(e.isoDate || e.date).getTime();
    return Number.isFinite(ts) && ts > 0 && ts < thirtyDaysAgoMs;
  });
  const allSpam = spamEmails;
  const largeAttachments = heavyEmails.filter((e) => e.size > 5 * 1024 * 1024);

  const rawModes: NukeMode[] = [
    {
      id: "spam",
      label: "Nuke all spam",
      description:
        "Trash every email in your spam folder. Spam is never worth keeping, so this is always safe.",
      safetyLevel: "safe",
      estimatedFree: allSpam.reduce((s, e) => s + e.size, 0),
      emails: allSpam,
    },
    {
      id: "old-promos",
      label: "Old promotions (30d+)",
      description:
        "Trash promotional emails older than 30 days. Sales, newsletters, and marketing you've already missed.",
      safetyLevel: "safe",
      estimatedFree: oldPromotions.reduce((s, e) => s + e.size, 0),
      emails: oldPromotions,
    },
    {
      id: "all-promos",
      label: "All promotions",
      description:
        "Trash every scanned email in your promotions tab. Includes recent newsletters and offers.",
      safetyLevel: "caution",
      estimatedFree: promotionsEmails.reduce((s, e) => s + e.size, 0),
      emails: promotionsEmails,
    },
    {
      id: "large-attachments",
      label: "Large attachments (5MB+)",
      description:
        "Trash emails carrying attachments over 5MB each. These are your biggest individual storage consumers.",
      safetyLevel: "aggressive",
      estimatedFree: largeAttachments.reduce((s, e) => s + e.size, 0),
      emails: largeAttachments,
    },
  ];

  const nukeModes = rawModes.filter((m) => m.emails.length > 0);

  const handleNuke = async () => {
    if (!activeMode) return;
    setIsRunning(true);
    setProgress({
      done: 0,
      total: activeMode.emails.length,
    });

    const trashedIds: string[] = [];
    let freedNow = 0;

    const emailSizeMap = new Map(activeMode.emails.map((e) => [e.id, e.size]));
    const batchSize = 20;

    try {
      if (isDemo) {
        for (let i = 0; i < activeMode.emails.length; i += 3) {
          const batch = activeMode.emails.slice(i, i + 3);
          await new Promise((r) => setTimeout(r, 120));
          for (const email of batch) {
            trashedIds.push(email.id);
            freedNow += email.size;
          }
          setProgress((p) => ({
            ...p,
            done: Math.min(p.total, i + batch.length),
          }));
        }
      } else {
        for (let i = 0; i < activeMode.emails.length; i += batchSize) {
          const batch = activeMode.emails.slice(i, i + batchSize);
          const ids = batch.map((e) => e.id);

          const res = await fetch("/api/gmail/trash", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids, action: "trash" }),
          });

          if (res.ok) {
            const data = await res.json();
            const succeeded: string[] = Array.isArray(data.succeeded)
              ? data.succeeded
              : [];
            for (const id of succeeded) {
              trashedIds.push(id);
              freedNow += emailSizeMap.get(id) ?? 0;
            }
          }

          setProgress((p) => ({
            ...p,
            done: Math.min(p.total, i + batch.length),
          }));
        }
      }
    } catch (err) {
      console.error("[StorageGoalTracker] Bulk trash failed:", err);
    } finally {
      setIsRunning(false);
      setActiveMode(null);
      if (trashedIds.length > 0) {
        onNukeComplete(freedNow, trashedIds);
      }
    }
  };

  // Correct degree-to-radian SVG arc math for gauge
  const R = 80;
  const CX = 110;
  const CY = 100;
  const startAngle = -210;
  const sweepAngle = 240;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPoint = (angle: number) => ({
    x: CX + R * Math.cos(toRad(angle)),
    y: CY + R * Math.sin(toRad(angle)),
  });

  const describeArc = (startDeg: number, endDeg: number) => {
    const clampedEnd = Math.max(startDeg + 0.5, endDeg);
    const s = arcPoint(startDeg);
    const e = arcPoint(clampedEnd);
    const large = clampedEnd - startDeg > 180 ? 1 : 0;
    return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };

  const trackEnd = startAngle + sweepAngle;
  const currentEnd =
    startAngle + (sweepAngle * Math.min(100, Math.max(0, currentPct))) / 100;
  const targetEnd = startAngle + (sweepAngle * targetPercent) / 100;

  return (
    <>
      <AnimatePresence>
        {activeMode && (
          <NukeConfirmModal
            mode={activeMode}
            onConfirm={handleNuke}
            onCancel={() => !isRunning && setActiveMode(null)}
            isRunning={isRunning}
            progress={progress}
            formatSize={formatSize}
          />
        )}
      </AnimatePresence>

      <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
        <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
          Storage goal
        </p>
        <h2 className="gs-syne text-3xl font-bold tracking-tight mb-8">
          {goalReached ? "🎯 Goal reached" : `Get to ${targetPercent}% used`}
        </h2>

        <div className="grid md:grid-cols-2 gap-8 items-center mb-10">
          {/* Gauge */}
          <div className="flex flex-col items-center">
            <svg width="220" height="160" viewBox="0 0 220 160">
              {/* track */}
              <path
                d={describeArc(startAngle, trackEnd)}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* target zone */}
              <path
                d={describeArc(startAngle, targetEnd)}
                fill="none"
                stroke="rgba(34,197,94,0.16)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* current fill */}
              {currentPct > 0 && (
                <motion.path
                  d={describeArc(startAngle, currentEnd)}
                  fill="none"
                  stroke={
                    currentPct > 80
                      ? "#f87171"
                      : currentPct > 60
                      ? "#facc15"
                      : "#4ade80"
                  }
                  strokeWidth="12"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                />
              )}
              {/* target tick */}
              {(() => {
                const tp = arcPoint(targetEnd);
                return (
                  <circle
                    cx={tp.x}
                    cy={tp.y}
                    r="5"
                    fill="#4ade80"
                    opacity="0.85"
                  />
                );
              })()}
              {/* center text */}
              <text
                x={CX}
                y={CY - 8}
                textAnchor="middle"
                fill="white"
                fontSize="28"
                fontFamily="Syne, sans-serif"
                fontWeight="700"
              >
                {Math.round(currentPct)}%
              </text>
              <text
                x={CX}
                y={CY + 16}
                textAnchor="middle"
                fill="#52525b"
                fontSize="11"
                fontFamily="DM Mono, monospace"
              >
                used
              </text>
              <text
                x={CX}
                y={CY + 34}
                textAnchor="middle"
                fill="#22c55e"
                fontSize="10"
                fontFamily="DM Mono, monospace"
              >
                goal: {targetPercent}%
              </text>
            </svg>

            {freedBytes > 0 && (
              <div className="gs-mono text-[11px] text-emerald-500 mt-1">
                ↓ <AnimatedBytes value={freedBytes} formatSize={formatSize} />{" "}
                freed this session
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="space-y-4">
            <div className="border border-white/[0.06] rounded-2xl p-4 bg-white/[0.01]">
              <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-1">
                Still need to free
              </p>
              <p className="gs-syne text-2xl font-bold">
                {goalReached ? "0 MB" : formatSize(bytesToFree)}
              </p>
              {!goalReached && (
                <p className="gs-mono text-[11px] text-zinc-400 mt-1">
                  to reach {targetPercent}% used
                </p>
              )}
            </div>
            <div className="border border-white/[0.06] rounded-2xl p-4 bg-white/[0.01]">
              <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-1">
                Currently using
              </p>
              <p className="gs-syne text-2xl font-bold">
                <AnimatedBytes value={currentUsed} formatSize={formatSize} />
              </p>
              <p className="gs-mono text-[11px] text-zinc-400 mt-1">
                of {formatSize(totalLimit)} total
              </p>
            </div>
          </div>
        </div>

        {/* Nuke modes */}
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-4">
            Bulk cleanup actions
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {nukeModes.map((mode) => {
              const colors = SAFETY_COLORS[mode.safetyLevel];
              return (
                <motion.button
                  key={mode.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveMode(mode)}
                  className="text-left border rounded-2xl p-5 transition-all group"
                  style={{
                    background: colors.bg,
                    borderColor: colors.border,
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="gs-mono text-[9px] px-2 py-0.5 rounded uppercase tracking-[0.15em]"
                          style={{
                            background: colors.border,
                            color: colors.text,
                          }}
                        >
                          {colors.label}
                        </span>
                      </div>
                      <p className="gs-syne text-[15px] font-bold text-white/90 mt-2">
                        {mode.label}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className="gs-syne text-lg font-bold"
                        style={{ color: colors.text }}
                      >
                        {formatSize(mode.estimatedFree)}
                      </p>
                      <p className="gs-mono text-[10px] text-zinc-400">
                        {mode.emails.length} emails
                      </p>
                    </div>
                  </div>
                  <p className="gs-mono text-[11px] text-zinc-500 leading-relaxed">
                    {mode.description}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {nukeModes.length === 0 && (
            <p className="gs-mono text-[12px] text-zinc-400 text-center py-6">
              Run a scan to see cleanup actions.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
