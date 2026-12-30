"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { splitDuplicateGroup } from "@/lib/demo-data";
import ConfirmActionModal from "@/components/dashboard/ConfirmActionModal";
import type { DuplicateGroup } from "@/lib/types";

type Props = {
  duplicateFiles: DuplicateGroup[];
  formatSize: (bytes: number) => string;
  onTrashDuplicates: (
    ids: string[],
    label: string
  ) => Promise<{ freed: number; deleted: string[] }>;
};

interface PendingDuplicateAction {
  key: string;
  ids: string[];
  label: string;
  title: string;
  description: string;
  count: number;
  bytes: number;
}

export default function DuplicateStorage({
  duplicateFiles,
  formatSize,
  onTrashDuplicates,
}: Props) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingDuplicateAction | null>(null);

  const totalWaste = duplicateFiles.reduce(
    (sum, g) => sum + Number(g.wastedSpace || 0),
    0
  );

  const allExtraIds = duplicateFiles.flatMap((group) =>
    splitDuplicateGroup(group).extras.map((f) => f.id)
  );

  const requestCleanGroup = (group: DuplicateGroup, key: string) => {
    const { original, extras } = splitDuplicateGroup(group);
    if (extras.length === 0) return;

    setPending({
      key,
      ids: extras.map((f) => f.id),
      label: `MD5 duplicates of ${original.name}`,
      title: `Keep "${original.name}"`,
      description: `Your original file stays untouched. ${extras.length} identical duplicate cop${extras.length > 1 ? "ies" : "y"} will be moved to Google Drive Trash.`,
      count: extras.length,
      bytes: group.wastedSpace,
    });
  };

  const requestCleanAll = () => {
    if (allExtraIds.length === 0) return;

    setPending({
      key: "__all__",
      ids: allExtraIds,
      label: `All ${allExtraIds.length} MD5 duplicate copies`,
      title: `Clean all ${duplicateFiles.length} duplicate groups`,
      description: `GhostSpace will keep 1 original file from every group and move ${allExtraIds.length} identical extra copies to Drive Trash.`,
      count: allExtraIds.length,
      bytes: totalWaste,
    });
  };

  const executePending = async () => {
    if (!pending) return;
    setBusyKey(pending.key);
    try {
      await onTrashDuplicates(pending.ids, pending.label);
      setPending(null);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <>
      <ConfirmActionModal
        open={Boolean(pending)}
        eyebrow="Exact MD5 Deduplication"
        title={pending?.title ?? ""}
        description={pending?.description ?? ""}
        itemCount={pending?.count}
        itemLabel={pending?.count === 1 ? "duplicate copy" : "duplicate copies"}
        estimatedSize={pending ? formatSize(pending.bytes) : undefined}
        confirmLabel="Trash extra copies"
        tone="indigo"
        loading={busyKey !== null}
        onConfirm={executePending}
        onCancel={() => setPending(null)}
      />

      <div className="border border-white/[0.08] rounded-3xl p-6 sm:p-8 bg-[#0f0f14]">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-7">
          <div>
            <p className="gs-mono text-[10px] uppercase tracking-[0.25em] text-indigo-400 mb-2">
              Exact MD5 Deduplication
            </p>
            <h2 className="gs-syne text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Duplicate Storage
            </h2>
            <p className="gs-mono text-xs text-zinc-400 mt-1.5">
              Originals are kept automatically · Extra copies move to 30-day
              Drive Trash
            </p>
          </div>

          {allExtraIds.length > 0 && (
            <button
              onClick={requestCleanAll}
              disabled={busyKey !== null}
              className="gs-mono text-xs px-5 py-2.5 rounded-full bg-indigo-500 text-white font-medium hover:bg-indigo-400 transition disabled:opacity-40 flex-shrink-0"
            >
              {busyKey === "__all__"
                ? "Cleaning copies…"
                : `✦ Clean All (${allExtraIds.length}) · Free ${formatSize(totalWaste)}`}
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          {duplicateFiles.length === 0 && (
            <div className="border border-white/[0.06] bg-black/30 rounded-2xl p-8 text-center">
              <p className="gs-mono text-xs text-zinc-300">
                ✓ Zero duplicate Drive files detected.
              </p>
            </div>
          )}

          <AnimatePresence mode="popLayout">
            {duplicateFiles.map((duplicate, i) => {
              const key = `${duplicate.name}-${duplicate.size}-${i}`;
              const { original, extras } = splitDuplicateGroup(duplicate);
              const isBusy = busyKey === key || busyKey === "__all__";

              return (
                <motion.div
                  key={key}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border border-white/[0.08] bg-[#13131b] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300 text-base flex-shrink-0">
                        ⧉
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm sm:text-base font-semibold text-white truncate max-w-[340px]">
                            {original.name}
                          </h3>
                          <span className="gs-mono text-[9px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 text-indigo-200">
                            {duplicate.matchType === "md5"
                              ? "Exact MD5"
                              : "Name + Size"}
                          </span>
                        </div>
                        <p className="gs-mono text-[11px] text-zinc-400 mt-1">
                          {duplicate.count} identical files ·{" "}
                          {formatSize(duplicate.size)} each ·{" "}
                          <strong className="text-white">
                            {formatSize(duplicate.wastedSpace)} wasted
                          </strong>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => requestCleanGroup(duplicate, key)}
                      disabled={busyKey !== null || extras.length === 0}
                      className="gs-mono text-[11px] px-4 py-2 rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500 hover:text-white transition disabled:opacity-40 flex-shrink-0"
                    >
                      {isBusy
                        ? "Moving…"
                        : `Keep 1 · Trash ${extras.length} cop${extras.length > 1 ? "ies" : "y"}`}
                    </button>
                  </div>

                  {/* Keep vs Trash breakdown */}
                  <div className="pt-3 border-t border-white/[0.06] space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="gs-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex-shrink-0">
                          KEEP
                        </span>
                        <span className="gs-mono text-[11px] text-zinc-200 truncate">
                          {original.name}
                        </span>
                      </div>
                      <span className="gs-mono text-[10px] text-zinc-500 flex-shrink-0">
                        Original
                      </span>
                    </div>

                    {extras.map((extra) => (
                      <div
                        key={extra.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="gs-mono text-[9px] px-2 py-0.5 rounded bg-red-500/15 border border-red-400/30 text-red-300 flex-shrink-0">
                            TRASH
                          </span>
                          <span className="gs-mono text-[11px] text-zinc-400 truncate">
                            {extra.name}
                          </span>
                        </div>
                        <span className="gs-mono text-[10px] text-zinc-400 flex-shrink-0">
                          −{formatSize(extra.size)}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
