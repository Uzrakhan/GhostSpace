"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PhotosCleanupGuideProps {
  estimatedPhotosUsage: number;
  totalLimit: number;
  formatSize: (bytes: number) => string;
}

interface CleanupStep {
  id: string;
  title: string;
  description: string;
  url: string;
  urlLabel: string;
  estimatedSavingPercent: number; // rough % of photos storage this typically frees
  icon: string;
  category: "auto" | "manual";
  tip: string;
}

const STEPS: CleanupStep[] = [
  {
    id: "trash",
    title: "Empty your Photos trash",
    description: "Google Photos has its own trash separate from Drive. Deleted photos sit here for 60 days still counting against your quota.",
    url: "https://photos.google.com/trash",
    urlLabel: "Open Photos Trash →",
    estimatedSavingPercent: 5,
    icon: "🗑",
    category: "auto",
    tip: "Click 'Empty Trash' in the top right. This is instant and can't be undone — but if you deleted something recently, check first.",
  },
  {
    id: "screenshots",
    title: "Bulk delete screenshots",
    description: "Screenshots are the #1 silent storage killer. Most people have thousands they've never looked at again.",
    url: "https://photos.google.com/search/screenshots",
    urlLabel: "Open Screenshots →",
    estimatedSavingPercent: 12,
    icon: "📱",
    category: "manual",
    tip: "Press and hold the first photo to enter select mode, then tap others quickly. Select all on a date by tapping the date circle.",
  },
  {
    id: "videos",
    title: "Delete large videos",
    description: "Videos are 50-100x larger than photos per item. A single 4K video can be 500MB+.",
    url: "https://photos.google.com/search/videos",
    urlLabel: "Open Videos →",
    estimatedSavingPercent: 25,
    icon: "🎥",
    category: "manual",
    tip: "Sort by oldest — videos from 3+ years ago are rarely rewatched. Download any you want to keep to an external drive first.",
  },
  {
    id: "storage-saver",
    title: "Convert originals to Storage Saver",
    description: "If you're storing photos in 'Original quality', switching to 'Storage Saver' compresses them with no visible quality loss. This is Google's own recommended setting.",
    url: "https://photos.google.com/settings",
    urlLabel: "Open Photos Settings →",
    estimatedSavingPercent: 30,
    icon: "🗜",
    category: "auto",
    tip: "Go to Settings → 'Recover storage' → Google will compress your existing originals to Storage Saver. This is reversible if you have Google One.",
  },
  {
    id: "blurry",
    title: "Delete blurry and dark photos",
    description: "Google automatically detects blurry, dark, and low-quality photos. These are the ones you'd never actually share or print.",
    url: "https://photos.google.com/search/blurry",
    urlLabel: "Open Blurry Photos →",
    estimatedSavingPercent: 8,
    icon: "🌫",
    category: "manual",
    tip: "Also try searching 'dark photos' and 'low quality' in the search bar — Google's AI categorizes these automatically.",
  },
  {
    id: "duplicates",
    title: "Remove duplicate photos",
    description: "Photos backed up from multiple devices or imported multiple times create silent duplicates, each counting against your storage.",
    url: "https://photos.google.com/search/duplicates",
    urlLabel: "Open Duplicates →",
    estimatedSavingPercent: 10,
    icon: "👯",
    category: "manual",
    tip: "Google now has a built-in duplicates finder. It groups near-identical photos so you can keep the best and delete the rest.",
  },
  {
    id: "shared-albums",
    title: "Leave shared albums you don't need",
    description: "Photos in albums shared with you count against YOUR quota if you've saved them. Unsaving them removes them from your storage.",
    url: "https://photos.google.com/sharing",
    urlLabel: "Open Shared Albums →",
    estimatedSavingPercent: 5,
    icon: "🔗",
    category: "manual",
    tip: "Go to Sharing → click an album → three dots → 'Leave album'. Only do this for albums you don't need anymore.",
  },
  {
    id: "google-one",
    title: "Use Google One's storage manager",
    description: "Google One has a dedicated storage manager that finds large, dark, blurry, and duplicate photos all in one place — even without a paid plan.",
    url: "https://one.google.com/storage/management",
    urlLabel: "Open Storage Manager →",
    estimatedSavingPercent: 20,
    icon: "✨",
    category: "auto",
    tip: "This is the most powerful tool available — it's Google's own cleaner. Under 'Review and free up space' → Photos. Works best on desktop.",
  },
];

const CATEGORY_COLORS = {
  auto: { bg: "rgba(34,197,94,0.07)", border: "rgba(34,197,94,0.18)", text: "#4ade80", label: "Quick win" },
  manual: { bg: "rgba(148,163,184,0.05)", border: "rgba(148,163,184,0.12)", text: "#94a3b8", label: "Manual" },
};

function StepCard({
  step,
  checked,
  onToggle,
  index,
}: {
  step: CleanupStep;
  checked: boolean;
  onToggle: (id: string) => void;
  index: number;
}) {
  const [showTip, setShowTip] = useState(false);
  const colors = CATEGORY_COLORS[step.category];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: checked ? 0.45 : 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="border rounded-2xl p-5 transition-all"
      style={{
        background: checked ? "rgba(255,255,255,0.01)" : colors.bg,
        borderColor: checked ? "rgba(255,255,255,0.05)" : colors.border,
      }}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(step.id)}
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all ${
            checked ? "bg-white/20 border-white/30" : "border-white/20 hover:border-white/40"
          }`}
        >
          {checked && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4l3 3L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-lg">{step.icon}</span>
            <span className={`gs-mono text-[13px] font-medium ${checked ? "line-through text-zinc-400" : "text-white/90"}`}>
              {step.title}
            </span>
            <span
              className="gs-mono text-[9px] px-2 py-0.5 rounded uppercase tracking-[0.12em] flex-shrink-0"
              style={{ background: colors.border, color: colors.text }}
            >
              {colors.label}
            </span>
          </div>

          <p className="gs-mono text-[11px] text-zinc-500 leading-relaxed mb-3">
            {step.description}
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <a
              href={step.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="gs-mono text-[11px] px-3 py-1.5 rounded-lg border border-white/[0.1] text-white/60 hover:text-white hover:border-white/25 transition-all inline-flex items-center gap-1"
            >
              {step.urlLabel}
            </a>

            <button
              onClick={() => setShowTip((v) => !v)}
              className="gs-mono text-[10px] text-zinc-400 hover:text-zinc-400 transition"
            >
              {showTip ? "hide tip" : "how? →"}
            </button>
          </div>

          <AnimatePresence>
            {showTip && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 border border-white/[0.06] rounded-xl px-4 py-3 bg-white/[0.02]">
                  <p className="gs-mono text-[11px] text-zinc-400 leading-relaxed">
                    💡 {step.tip}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Estimated saving */}
        <div className="text-right flex-shrink-0">
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.1em]">saves ~</p>
          <p className="gs-syne text-lg font-bold" style={{ color: checked ? "#3f3f46" : colors.text }}>
            {step.estimatedSavingPercent}%
          </p>
          <p className="gs-mono text-[9px] text-zinc-400">of Photos</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function PhotosCleanupGuide({
  estimatedPhotosUsage,
  totalLimit,
  formatSize,
}: PhotosCleanupGuideProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<"all" | "auto" | "manual">("all");

  // persist checked steps
  useEffect(() => {
    try {
      const saved = localStorage.getItem("gs_photos_steps");
      if (saved) setChecked(new Set(JSON.parse(saved)));
    } catch {}
  }, []);

  const toggleStep = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      try {
        localStorage.setItem("gs_photos_steps", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  const completedSteps = STEPS.filter((s) => checked.has(s.id));
  const completedSavingPct = Math.min(
    75, // cap since percentages overlap
    completedSteps.reduce((sum, s) => sum + s.estimatedSavingPercent, 0) * 0.5 // conservative multiplier
  );
  const estimatedFreed = (completedSavingPct / 100) * estimatedPhotosUsage;
  const progressPct = Math.round((checked.size / STEPS.length) * 100);

  const filtered = filter === "all" ? STEPS : STEPS.filter((s) => s.category === filter);

  // sort: unchecked first
  const sorted = [...filtered].sort((a, b) => {
    const ac = checked.has(a.id) ? 1 : 0;
    const bc = checked.has(b.id) ? 1 : 0;
    return ac - bc;
  });

  const photosPercent = totalLimit > 0
    ? Math.round((estimatedPhotosUsage / totalLimit) * 100)
    : 0;

  return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
            Google Photos
          </p>
          <h2 className="gs-syne text-3xl font-bold tracking-tight">
            Photos cleanup guide
          </h2>
          <p className="gs-mono text-[12px] text-zinc-400 mt-2">
            API-restricted · manual steps with direct links
          </p>
        </div>

        {/* Photos usage bubble */}
        <div className="text-right border border-white/[0.07] rounded-2xl px-5 py-4 bg-white/[0.015]">
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.15em] mb-1">Photos using</p>
          <p className="gs-syne text-2xl font-bold text-white">{formatSize(estimatedPhotosUsage)}</p>
          <p className="gs-mono text-[10px] text-zinc-400 mt-1">~{photosPercent}% of your quota</p>
        </div>
      </div>

      {/* Why we can't automate this */}
      <div className="border border-amber-500/15 bg-amber-500/5 rounded-xl px-5 py-4 mb-8 mt-6">
        <div className="flex items-start gap-3">
          <span className="text-amber-500/70 text-sm mt-0.5">⚠</span>
          <div>
            <p className="gs-mono text-[11px] text-amber-500/80 font-medium mb-1">
              Google Photos API is restricted
            </p>
            <p className="gs-mono text-[11px] text-zinc-500 leading-relaxed">
              Unlike Gmail and Drive, Google Photos doesn't allow third-party apps to list or delete photos programmatically. The steps below link directly to the right Google Photos pages — these are the same tools Google recommends, just surfaced in one place.
            </p>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="border border-white/[0.06] rounded-2xl p-4 bg-white/[0.01]">
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-2">Steps done</p>
          <p className="gs-syne text-3xl font-bold">{checked.size}<span className="text-zinc-400 text-xl">/{STEPS.length}</span></p>
          <div className="h-1 rounded-full bg-white/[0.05] mt-3 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-white/30"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="border border-white/[0.06] rounded-2xl p-4 bg-white/[0.01]">
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-2">Est. freed</p>
          <p className="gs-syne text-3xl font-bold text-emerald-400">
            {estimatedFreed > 0 ? formatSize(estimatedFreed) : "—"}
          </p>
          <p className="gs-mono text-[10px] text-zinc-400 mt-1">conservative estimate</p>
        </div>

        <div className="border border-white/[0.06] rounded-2xl p-4 bg-white/[0.01]">
          <p className="gs-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-2">Biggest win</p>
          <p className="gs-syne text-lg font-bold">Storage Saver</p>
          <p className="gs-mono text-[10px] text-zinc-400 mt-1">can save up to 30% of Photos</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-5">
        {(["all", "auto", "manual"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`gs-mono text-[10px] px-3 py-1.5 rounded-lg border transition-all ${
              filter === f
                ? "bg-white/10 border-white/20 text-white"
                : "border-white/[0.06] text-zinc-400 hover:text-zinc-400"
            }`}
          >
            {f === "all" ? "All steps" : f === "auto" ? "⚡ Quick wins" : "🖱 Manual"}
          </button>
        ))}
        {checked.size > 0 && (
          <button
            onClick={() => {
              setChecked(new Set());
              try { localStorage.removeItem("gs_photos_steps"); } catch {}
            }}
            className="gs-mono text-[10px] text-zinc-400 hover:text-zinc-500 transition ml-auto"
          >
            Reset progress
          </button>
        )}
      </div>

      {/* Steps */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {sorted.map((step, i) => (
            <StepCard
              key={step.id}
              step={step}
              checked={checked.has(step.id)}
              onToggle={toggleStep}
              index={i}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Completion message */}
      <AnimatePresence>
        {checked.size === STEPS.length && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 border border-emerald-500/20 bg-emerald-500/5 rounded-2xl p-6 text-center"
          >
            <p className="text-2xl mb-2">🎯</p>
            <p className="gs-syne text-lg font-bold text-emerald-400">All steps complete</p>
            <p className="gs-mono text-[11px] text-zinc-500 mt-1">
              Refresh your storage quota in a few minutes — Google takes time to update usage after deletions.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}