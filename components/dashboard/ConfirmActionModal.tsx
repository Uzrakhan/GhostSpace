"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

interface ConfirmActionModalProps {
  open: boolean;
  eyebrow?: string;
  title: string;
  description: string;
  itemCount?: number;
  itemLabel?: string;
  estimatedSize?: string;
  confirmLabel?: string;
  tone?: "indigo" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmActionModal({
  open,
  eyebrow = "Confirm Cleanup",
  title,
  description,
  itemCount,
  itemLabel = "items",
  estimatedSize,
  confirmLabel = "Move to Trash",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmActionModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, loading, onCancel]);

  if (!mounted) return null;

  const isIndigo = tone === "indigo";

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(4, 4, 8, 0.8)",
            backdropFilter: "blur(8px)",
          }}
          onClick={() => !loading && onCancel()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[336px] sm:max-w-[376px] max-h-[85vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0e0e14] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.92)]"
          >
            {/* Top 1px sheen */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-6 right-6 h-px"
              style={{
                background: isIndigo
                  ? "linear-gradient(90deg, transparent, rgba(165,180,252,0.6), transparent)"
                  : "linear-gradient(90deg, transparent, rgba(248,113,113,0.55), transparent)",
              }}
            />

            {/* Eyebrow */}
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isIndigo ? "bg-indigo-400" : "bg-red-400"
                }`}
              />
              <span
                className={`gs-mono text-[9px] uppercase tracking-[0.22em] ${
                  isIndigo ? "text-indigo-300" : "text-red-300"
                }`}
              >
                {eyebrow}
              </span>
            </div>

            <h3 className="gs-syne text-lg sm:text-xl font-bold text-white leading-snug break-words">
              {title}
            </h3>

            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              {description}
            </p>

            {/* Compact summary metrics */}
            {(itemCount !== undefined || estimatedSize) && (
              <div className="mt-4 rounded-xl border border-white/[0.08] bg-black/45 px-3.5 py-2.5 space-y-1.5">
                {itemCount !== undefined && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="gs-mono text-zinc-400">Affected</span>
                    <span className="gs-mono text-white font-medium">
                      {itemCount} {itemLabel}
                    </span>
                  </div>
                )}
                {estimatedSize && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="gs-mono text-zinc-400">Recovery</span>
                    <span
                      className={`gs-mono font-semibold ${
                        isIndigo ? "text-indigo-300" : "text-white"
                      }`}
                    >
                      {estimatedSize}
                    </span>
                  </div>
                )}
              </div>
            )}

            <p className="gs-mono text-[10px] text-zinc-500 mt-3">
              Moves to 30-day Trash · Reversible anytime.
            </p>

            {/* Compact Actions */}
            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="flex-1 gs-mono text-[11px] py-2.5 rounded-xl border border-white/15 bg-white/[0.03] text-zinc-300 hover:text-white hover:border-white/30 transition disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={`flex-1 gs-mono text-[11px] py-2.5 px-3 rounded-xl font-semibold transition disabled:opacity-50 truncate ${
                  isIndigo
                    ? "bg-indigo-500 text-white hover:bg-indigo-400"
                    : "bg-red-500/20 border border-red-400/45 text-red-200 hover:bg-red-500/30 hover:text-white"
                }`}
              >
                {loading ? "Moving…" : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
