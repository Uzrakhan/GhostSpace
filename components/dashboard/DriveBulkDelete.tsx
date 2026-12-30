"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCleanupReason } from "@/lib/formatters";
import ConfirmActionModal from "@/components/dashboard/ConfirmActionModal";
import type { DriveFileItem } from "@/lib/types";

interface DriveBulkDeleteProps {
  largestDriveFiles: DriveFileItem[];
  cleanupCandidates: DriveFileItem[];
  formatSize: (bytes: number) => string;
  getFileIcon: (mime: string) => string;
  onDeleted: (freedBytes: number, ids: string[]) => void;
  deleteFiles: (
    ids: string[]
  ) => Promise<{ freed: number; deleted: string[] }>;
  isDemo?: boolean;
}

type SortKey = "size" | "date" | "type";
type FilterKey = "all" | "video" | "image" | "archive" | "doc" | "other";

const FILTER_LABELS: Record<FilterKey, string> = {
  all: "All files",
  video: "Videos",
  image: "Images",
  archive: "Archives",
  doc: "Docs",
  other: "Other",
};

function matchesFilter(mime: string, filter: FilterKey): boolean {
  const m = (mime || "").toLowerCase();
  if (filter === "all") return true;
  if (filter === "video") return m.includes("video");
  if (filter === "image") return m.includes("image");
  if (filter === "archive") {
    return (
      m.includes("zip") ||
      m.includes("rar") ||
      m.includes("tar") ||
      m.includes("7z")
    );
  }
  if (filter === "doc") {
    return (
      m.includes("pdf") ||
      m.includes("document") ||
      m.includes("presentation") ||
      m.includes("spreadsheet")
    );
  }
  return (
    !m.includes("video") &&
    !m.includes("image") &&
    !m.includes("zip") &&
    !m.includes("pdf") &&
    !m.includes("document")
  );
}

function FileRow({
  file,
  selected,
  onToggle,
  formatSize,
  getFileIcon,
  index,
  isDemo,
}: {
  file: DriveFileItem;
  selected: boolean;
  onToggle: (id: string) => void;
  formatSize: (n: number) => string;
  getFileIcon: (mime: string) => string;
  index: number;
  isDemo?: boolean;
}) {
  const bytes = Number(file.size) || 0;
  const rawDate = file.modifiedTime || file.createdTime;
  const modified = rawDate ? new Date(rawDate).toLocaleDateString() : "Unknown";
  const reason = getCleanupReason(file);
  const driveUrl =
    file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      onClick={() => onToggle(file.id)}
      className={`flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-3.5 rounded-xl cursor-pointer transition-all border ${
        selected
          ? "bg-indigo-500/10 border-indigo-400/40"
          : "bg-white/[0.015] border-white/[0.06] hover:bg-white/[0.035] hover:border-white/[0.12]"
      }`}
    >
      <div
        className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-all ${
          selected ? "bg-indigo-500 border-indigo-400" : "border-white/25"
        }`}
      >
        {selected && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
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

      <span className="text-lg flex-shrink-0">
        {getFileIcon(file.mimeType)}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="gs-mono text-xs text-white truncate max-w-[260px] sm:max-w-[380px]">
            {file.name}
          </p>
          <span className="gs-mono text-[9px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300 hidden sm:inline">
            {reason}
          </span>
        </div>
        <p className="gs-mono text-[10px] text-zinc-400 mt-0.5">
          Modified {modified}
        </p>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <p className="gs-mono text-xs sm:text-[13px] text-white/90 font-medium">
          {formatSize(bytes)}
        </p>
        {!isDemo && (
          <a
            href={driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="gs-mono text-[10px] px-2.5 py-1 rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition hidden sm:inline-block"
          >
            Open ↗
          </a>
        )}
      </div>
    </motion.div>
  );
}

export default function DriveBulkDelete({
  largestDriveFiles,
  cleanupCandidates,
  formatSize,
  getFileIcon,
  onDeleted,
  deleteFiles,
  isDemo = false,
}: DriveBulkDeleteProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("size");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [toast, setToast] = useState<string | null>(null);

  const allFiles = useMemo(() => {
    const seen = new Set<string>();
    const combined = [...largestDriveFiles, ...cleanupCandidates];
    return combined.filter((f) => {
      if (seen.has(f.id)) return false;
      seen.add(f.id);
      return true;
    });
  }, [largestDriveFiles, cleanupCandidates]);

  const sorted = useMemo(() => {
    const files = allFiles.filter((f) => matchesFilter(f.mimeType, filter));
    if (sortKey === "size") {
      return [...files].sort((a, b) => Number(b.size) - Number(a.size));
    }
    if (sortKey === "date") {
      return [...files].sort(
        (a, b) =>
          new Date(a.modifiedTime || a.createdTime || 0).getTime() -
          new Date(b.modifiedTime || b.createdTime || 0).getTime()
      );
    }
    return [...files].sort((a, b) => a.mimeType.localeCompare(b.mimeType));
  }, [allFiles, filter, sortKey]);

  const toggleFile = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(sorted.map((f) => f.id)));
  const selectNone = () => setSelected(new Set());

  const selectedFiles = sorted.filter((f) => selected.has(f.id));
  const selectedBytes = selectedFiles.reduce(
    (s, f) => s + Number(f.size),
    0
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const requestDelete = () => {
    if (selected.size === 0 || isDeleting) return;
    setConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (selected.size === 0) return;

    setIsDeleting(true);
    setProgress({ done: 0, total: selected.size });

    try {
      const ids = [...selected];
      const { freed, deleted } = await deleteFiles(ids);

      setProgress({ done: selected.size, total: selected.size });
      setSelected(new Set());
      setConfirmOpen(false);
      if (deleted.length > 0) {
        onDeleted(freed, deleted);
        showToast(
          `${deleted.length} file${deleted.length !== 1 ? "s" : ""} moved to trash · freed ${formatSize(freed)}`
        );
      } else {
        showToast("No files could be moved to trash");
      }
    } catch (err) {
      console.error("[DriveBulkDelete] Error:", err);
      showToast("Failed to move Drive files to trash");
    } finally {
      setIsDeleting(false);
    }
  };

  const totalBytes = allFiles.reduce((s, f) => s + Number(f.size), 0);
  const pct =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <>
      <ConfirmActionModal
        open={confirmOpen}
        eyebrow="Google Drive Cleanup"
        title={`Move ${selected.size} Drive file${selected.size > 1 ? "s" : ""} to Trash?`}
        description="Selected files will be moved to your Google Drive Trash so you can recover them anytime within 30 days."
        itemCount={selected.size}
        itemLabel={selected.size === 1 ? "Drive file" : "Drive files"}
        estimatedSize={formatSize(selectedBytes)}
        confirmLabel="Move to Trash"
        tone="danger"
        loading={isDeleting}
        onConfirm={executeDelete}
        onCancel={() => setConfirmOpen(false)}
      />

      <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 gs-mono text-[11px] px-5 py-3 rounded-md border border-white/15 bg-black text-white shadow-2xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
            Google Drive
          </p>
          <h2 className="gs-syne text-3xl font-bold tracking-tight">
            Bulk delete Drive files
          </h2>
          <p className="gs-mono text-[12px] text-zinc-400 mt-2">
            {allFiles.length} files · {formatSize(totalBytes)} recoverable
          </p>
        </div>

        {selected.size > 0 && !isDeleting && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-right"
          >
            <p className="gs-mono text-[11px] text-zinc-500 mb-2">
              {selected.size} selected · {formatSize(selectedBytes)}
            </p>
            <button
              onClick={requestDelete}
              className="gs-mono text-[11px] px-5 py-2.5 rounded-xl border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/50 transition"
            >
              Move to trash →
            </button>
          </motion.div>
        )}

        {isDeleting && (
          <div className="text-right min-w-[140px]">
            <p className="gs-mono text-[11px] text-zinc-500 mb-2">
              {pct}% done
            </p>
            <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden w-32 ml-auto">
              <motion.div
                className="h-full rounded-full bg-white/40"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 my-6">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(FILTER_LABELS) as FilterKey[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`gs-mono text-[10px] px-3 py-1.5 rounded-lg border transition-all ${
                filter === f
                  ? "bg-white/10 border-white/20 text-white"
                  : "border-white/[0.06] text-zinc-400 hover:text-zinc-400"
              }`}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border border-white/[0.08] rounded-lg p-1">
            {(["size", "date", "type"] as SortKey[]).map((s) => (
              <button
                key={s}
                onClick={() => setSortKey(s)}
                className={`gs-mono text-[10px] px-2.5 py-1 rounded-md transition-all ${
                  sortKey === s
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-zinc-400"
                }`}
              >
                {s === "date" ? "oldest" : s}
              </button>
            ))}
          </div>

          <button
            onClick={
              selected.size === sorted.length && sorted.length > 0
                ? selectNone
                : selectAll
            }
            className="gs-mono text-[10px] text-zinc-400 hover:text-zinc-300 transition border border-white/[0.06] px-3 py-1.5 rounded-lg"
          >
            {selected.size === sorted.length && sorted.length > 0
              ? "Deselect all"
              : "Select all"}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <AnimatePresence mode="popLayout">
          {sorted.map((file, i) => (
            <FileRow
              key={file.id}
              file={file}
              selected={selected.has(file.id)}
              onToggle={toggleFile}
              formatSize={formatSize}
              getFileIcon={getFileIcon}
              index={i}
              isDemo={isDemo}
            />
          ))}
        </AnimatePresence>

        {sorted.length === 0 && (
          <p className="gs-mono text-[12px] text-zinc-400 text-center py-8">
            {allFiles.length === 0
              ? "Run a scan to see Drive files."
              : "No files match this filter."}
          </p>
        )}
      </div>

      <AnimatePresence>
        {selected.size > 0 && !isDeleting && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="sticky bottom-4 mt-6 border border-white/10 rounded-2xl px-6 py-4 flex items-center justify-between"
            style={{
              backgroundColor: "rgba(8,8,8,0.95)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div>
              <p className="gs-mono text-[12px] text-white">
                {selected.size} files selected
              </p>
              <p className="gs-mono text-[11px] text-zinc-500 mt-0.5">
                {formatSize(selectedBytes)} will be freed
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={selectNone}
                className="gs-mono text-[11px] text-zinc-400 hover:text-zinc-400 transition"
              >
                Clear
              </button>
              <button
                onClick={requestDelete}
                className="gs-mono text-[11px] px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/15 transition"
              >
                Move {selected.size} to trash →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
}
