"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

function TopSheen() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-6 right-6 h-px"
      style={{
        background:
          "linear-gradient(90deg, transparent, rgba(165,180,252,0.45), transparent)",
      }}
    />
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   1. HERO PHONE DEMO — Airy, compact, step-by-step mobile screen (252px)
   ────────────────────────────────────────────────────────────────────────── */
export function HeroPhoneDemo() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const delays = [2000, 2400, 2600, 3200];
    const timer = setTimeout(() => {
      setStep((s) => (s + 1) % 4);
    }, delays[step]);
    return () => clearTimeout(timer);
  }, [step, paused]);

  const usedPct = step >= 3 ? 58 : 86;
  const usedLabel = step >= 3 ? "8.7 GB" : "12.8 GB";

  return (
    <div className="flex flex-col items-center relative">
      <div
        className="pointer-events-none absolute -inset-6 rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.22) 0%, transparent 70%)",
        }}
      />

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative w-full max-w-[252px] rounded-[34px] border border-white/15 bg-[#0c0c10] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.9)] transition-transform duration-500 hover:-translate-y-1"
      >
        <TopSheen />
        <div className="rounded-[26px] overflow-hidden border border-white/10 bg-[#09090d] flex flex-col h-[390px]">
          <div className="px-4 pt-3 pb-3 bg-[#111117] border-b border-white/[0.08]">
            <div className="flex items-center justify-between text-[9px] gs-mono text-zinc-400 mb-2.5">
              <span>9:41</span>
              <div className="w-12 h-3 rounded-full bg-black border border-white/10" />
              <span>100%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="gs-syne text-xs font-bold text-white">
                GhostSpace
              </span>
              <span className="gs-mono text-[10px] text-indigo-300">
                {usedPct}% used
              </span>
            </div>
          </div>

          <div className="flex-1 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="gs-mono text-[10px] text-zinc-400 uppercase tracking-widest">
                  Quota
                </span>
                <span className="gs-mono text-xs font-medium text-white">
                  {usedLabel} / 15 GB
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                  animate={{ width: `${usedPct}%` }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className="my-auto py-4">
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="s0"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl border border-white/10 bg-[#121218] p-4 space-y-2.5 text-center"
                  >
                    <div className="w-7 h-7 mx-auto rounded-full border border-indigo-400/50 bg-indigo-500/15 flex items-center justify-center gs-mono text-[10px] text-indigo-300 animate-pulse">
                      ●
                    </div>
                    <p className="text-xs font-medium text-white">
                      Scanning Drive &amp; Gmail
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Checking MD5 hashes &amp; senders…
                    </p>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="s1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl border border-white/10 bg-[#121218] p-4 space-y-3"
                  >
                    <p className="gs-mono text-[9px] uppercase tracking-widest text-indigo-300">
                      Waste Found
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-300">MD5 Dupes</span>
                        <span className="gs-mono text-white">1.12 GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-300">Old Promos</span>
                        <span className="gs-mono text-white">1.42 GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-300">4K Videos</span>
                        <span className="gs-mono text-white">1.58 GB</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="s2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl border border-indigo-400/30 bg-[#121218] p-4 space-y-3 text-center"
                  >
                    <p className="gs-syne text-2xl font-bold text-white">
                      4.12 GB
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Ready to move to 30-day Trash
                    </p>
                    <button
                      onClick={() => setStep(3)}
                      className="w-full py-2 rounded-full bg-indigo-500 text-white text-[11px] font-semibold hover:bg-indigo-400 transition"
                    >
                      Clean safely →
                    </button>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="s3"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl border border-indigo-400/35 bg-indigo-500/15 p-4 space-y-2 text-center"
                  >
                    <p className="text-xs font-semibold text-white">
                      ✓ 4.12 GB Reclaimed
                    </p>
                    <p className="text-[11px] text-indigo-200">
                      Quota dropped 86% → 58%
                    </p>
                    <button
                      onClick={() => setStep(1)}
                      className="gs-mono text-[10px] underline text-zinc-200 hover:text-white pt-1"
                    >
                      ↩ Undo
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-1.5 pt-2">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  aria-label={`Step ${i + 1}`}
                  onClick={() => {
                    setPaused(true);
                    setStep(i);
                  }}
                  className={`h-1 rounded-full transition-all ${
                    step === i
                      ? "w-5 bg-indigo-400"
                      : "w-1.5 bg-white/20 hover:bg-white/45"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="gs-mono text-[10px] text-zinc-500 mt-3">
        Live simulated flow
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   2. AI COPILOT PHONE DEMO — Clean, minimal 252px chat phone
   ────────────────────────────────────────────────────────────────────────── */
const AI_CONVERSATIONS = [
  {
    prompt: "Why is my storage full?",
    reply:
      "You're at 86% (12.8 / 15 GB). MD5 Drive dupes (1.12 GB) and 30d+ Promos (1.42 GB) are your quickest safe wins.",
  },
  {
    prompt: "Top inbox sender?",
    reply:
      "wetransfer.com leads at 342 MB across 14 emails, followed by figma.com (268 MB). Trash either in one click.",
  },
];

export function AIChatPhoneDemo() {
  const [selected, setSelected] = useState(0);
  const current = AI_CONVERSATIONS[selected];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[252px] rounded-[34px] border border-white/15 bg-[#0c0c10] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.9)] transition-transform duration-500 hover:-translate-y-1">
        <TopSheen />
        <div className="rounded-[26px] overflow-hidden border border-white/10 bg-[#09090d] flex flex-col h-[370px]">
          <div className="px-4 py-3 bg-[#111117] border-b border-white/[0.08] flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              <span className="text-indigo-400 mr-1">✦</span>GhostSpace AI
            </span>
            <span className="gs-mono text-[9px] text-indigo-300">Gemini</span>
          </div>

          <div className="flex-1 p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3 my-auto">
              <motion.div
                key={`q-${selected}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-500 text-white px-3.5 py-2 text-[11px] font-medium"
              >
                {current.prompt}
              </motion.div>

              <motion.div
                key={`a-${selected}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06, duration: 0.26 }}
                className="mr-auto max-w-[94%] rounded-2xl rounded-bl-sm bg-[#14141b] border border-white/10 px-3.5 py-3 text-[11px] text-zinc-200 leading-relaxed"
              >
                {current.reply}
              </motion.div>
            </div>

            <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-1.5">
              {AI_CONVERSATIONS.map((item, idx) => (
                <button
                  key={item.prompt}
                  onClick={() => setSelected(idx)}
                  className={`w-full text-left text-[10px] px-3 py-2 rounded-xl border transition ${
                    selected === idx
                      ? "bg-indigo-500/15 border-indigo-400/45 text-white font-medium"
                      : "bg-transparent border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
                  }`}
                >
                  {item.prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   3. INTERACTIVE REPORT BREAKDOWN CARD
   ────────────────────────────────────────────────────────────────────────── */
type BreakdownTab = "dupes" | "senders" | "promos";

const BREAKDOWN_DATA: Record<
  BreakdownTab,
  {
    total: string;
    items: Array<{ title: string; meta: string; size: string }>;
  }
> = {
  dupes: {
    total: "1.12 GB",
    items: [
      {
        title: "Wedding_Drone_Clip.mp4",
        meta: "Exact MD5 · 2 copies",
        size: "520 MB",
      },
      {
        title: "RAW_Photos_Export.zip",
        meta: "Exact MD5 · 2 copies",
        size: "310 MB",
      },
      {
        title: "Q4_Investor_Pitch_Deck.pdf",
        meta: "Exact MD5 · 3 copies",
        size: "290 MB",
      },
    ],
  },
  senders: {
    total: "825 MB",
    items: [
      { title: "wetransfer.com", meta: "14 emails · Attachments", size: "342 MB" },
      { title: "figma.com", meta: "19 emails · Exports", size: "268 MB" },
      { title: "adobe.com", meta: "27 emails · Creative Cloud", size: "215 MB" },
    ],
  },
  promos: {
    total: "1.71 GB",
    items: [
      { title: "Promotions (30d+)", meta: "Expired offers", size: "1.42 GB" },
      { title: "Spam folder", meta: "194 messages", size: "290 MB" },
      { title: "Large attachments", meta: "5 MB+ emails", size: "840 MB" },
    ],
  },
};

export function InteractiveBreakdownCard() {
  const [tab, setTab] = useState<BreakdownTab>("dupes");
  const current = BREAKDOWN_DATA[tab];

  return (
    <div className="relative rounded-3xl border border-white/12 bg-[#0f0f14] p-6 sm:p-7 overflow-hidden">
      <TopSheen />
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-black border border-white/10">
          {(
            [
              { id: "dupes", label: "MD5 Dupes" },
              { id: "senders", label: "Senders" },
              { id: "promos", label: "Promos" },
            ] as { id: BreakdownTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative text-xs px-3.5 py-1.5 rounded-full transition font-medium ${
                tab === t.id ? "text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="audit-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-indigo-500"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        <span className="gs-mono text-xs text-indigo-300">{current.total}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="divide-y divide-white/[0.08]"
        >
          {current.items.map((item) => (
            <div
              key={item.title}
              className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {item.title}
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">{item.meta}</p>
              </div>
              <span className="gs-mono text-sm text-white flex-shrink-0">
                {item.size}
              </span>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   4. DESKTOP WEB APP SHOWCASE — Includes Sandboxed Email Viewer tab!
   ────────────────────────────────────────────────────────────────────────── */
type DesktopTab = "overview" | "drive" | "senders" | "viewer";

const DESK_FILES = [
  {
    id: "df1",
    name: "Tokyo_Trip_4K_Raw.mov",
    meta: "4K Video · Drive",
    sizeMB: 1894,
    cleaned: false,
  },
  {
    id: "df2",
    name: "MacBook_2022_Backup.zip",
    meta: "Archive · 2y+ old",
    sizeMB: 1147,
    cleaned: false,
  },
  {
    id: "df3",
    name: "Copy of Wedding_Drone_Clip_FINAL.mp4",
    meta: "Exact MD5 Duplicate",
    sizeMB: 520,
    cleaned: false,
  },
];

const DESK_SENDERS = [
  {
    id: "ds1",
    domain: "wetransfer.com",
    meta: "14 emails · Attachments",
    sizeMB: 342,
    cleaned: false,
  },
  {
    id: "ds2",
    domain: "figma.com",
    meta: "19 emails · Exports",
    sizeMB: 268,
    cleaned: false,
  },
  {
    id: "ds3",
    domain: "amazon.com",
    meta: "186 emails · Promos",
    sizeMB: 194,
    cleaned: false,
  },
];

function fmtMB(mb: number): string {
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb} MB`;
}

export function DesktopAppShowcase() {
  const [activeTab, setActiveTab] = useState<DesktopTab>("overview");
  const [files, setFiles] = useState(DESK_FILES);
  const [senders, setSenders] = useState(DESK_SENDERS);
  const [viewerTrashed, setViewerTrashed] = useState(false);
  const [viewerMode, setViewerMode] = useState<"html" | "text">("html");

  const freedMB =
    files.filter((f) => f.cleaned).reduce((s, f) => s + f.sizeMB, 0) +
    senders.filter((s) => s.cleaned).reduce((sum, s) => sum + s.sizeMB, 0) +
    (viewerTrashed ? 25 : 0);

  const currentUsedMB = Math.max(0, 12.84 * 1024 - freedMB);
  const pct = Math.round((currentUsedMB / (15 * 1024)) * 100);

  const toggleFile = (id: string) =>
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, cleaned: !f.cleaned } : f))
    );

  const toggleSender = (id: string) =>
    setSenders((prev) =>
      prev.map((s) => (s.id === id ? { ...s, cleaned: !s.cleaned } : s))
    );

  return (
    <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/12 bg-[#0d0d11] shadow-[0_32px_100px_rgba(0,0,0,0.85)]">
      <TopSheen />
      {/* Window Bar */}
      <div className="px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-[#131319] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        </div>

        <span className="gs-mono text-[11px] text-zinc-400 truncate hidden sm:inline">
          ghost-space.vercel.app/
          {activeTab === "viewer" ? "email?id=msg_l1" : "dashboard"}
        </span>
        <span className="gs-mono text-[11px] text-zinc-300 sm:hidden">
          GhostSpace App
        </span>

        <div className="flex items-center gap-2 flex-shrink-0">
          {freedMB > 0 && (
            <button
              onClick={() => {
                setFiles(DESK_FILES);
                setSenders(DESK_SENDERS);
                setViewerTrashed(false);
              }}
              className="gs-mono text-[10px] px-2.5 py-1 rounded-full bg-white/10 text-zinc-200 hover:bg-white/20 transition"
            >
              ↺ Reset
            </button>
          )}
          <span className="gs-mono text-[10px] text-indigo-300">
            {pct}% used
          </span>
        </div>
      </div>

      {/* Desktop + Mobile Adaptive Body */}
      <div className="grid md:grid-cols-12 md:min-h-[345px]">
        {/* Sidebar (desktop) / 2x2 Segmented Tabs + Live Quota (mobile) */}
        <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-white/[0.08] bg-[#0a0a0e] p-3.5 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "drive", label: "Drive & Dupes" },
                { id: "senders", label: "Senders" },
                { id: "viewer", label: "Email Viewer" },
              ] as { id: DesktopTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-center md:text-left text-xs px-3 py-2.5 rounded-xl transition font-medium ${
                  activeTab === item.id
                    ? "bg-indigo-500 text-white"
                    : "bg-white/[0.03] md:bg-transparent text-zinc-300 md:text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Live Quota Progress (visible on BOTH mobile and desktop) */}
          <div className="pt-3 border-t border-white/[0.08]">
            <div className="flex items-center justify-between gs-mono text-[10px] text-zinc-400 mb-1.5">
              <span>
                {freedMB > 0
                  ? `↓ ${fmtMB(freedMB)} freed`
                  : `${fmtMB(Math.round(currentUsedMB))} / 15 GB`}
              </span>
              <span className="text-indigo-300">{pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="md:col-span-9 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="desk-ov"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 sm:space-y-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    Storage Overview
                  </h3>
                  <Link
                    href="/dashboard?demo=true"
                    className="gs-mono text-[10px] sm:text-[11px] px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white text-black font-semibold hover:bg-zinc-200 transition flex-shrink-0"
                  >
                    Full Demo →
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {[
                    {
                      label: "Google Drive",
                      value: "6.48 GB",
                      sub: "14 owned files",
                      tab: "drive" as DesktopTab,
                      span: "",
                    },
                    {
                      label: "MD5 Dupes",
                      value: "1.12 GB",
                      sub: "3 exact groups",
                      tab: "drive" as DesktopTab,
                      span: "",
                    },
                    {
                      label: "Heavy Email",
                      value: "24.6 MB",
                      sub: "Inspect in viewer →",
                      tab: "viewer" as DesktopTab,
                      span: "col-span-2 sm:col-span-1",
                    },
                  ].map((card) => (
                    <button
                      key={card.label}
                      onClick={() => setActiveTab(card.tab)}
                      className={`text-left rounded-2xl border border-white/10 bg-[#131319] p-4 sm:p-5 hover:border-indigo-400/40 hover:-translate-y-0.5 transition ${card.span}`}
                    >
                      <p className="text-[11px] sm:text-xs text-zinc-400">
                        {card.label}
                      </p>
                      <p className="text-xl sm:text-2xl font-bold text-white mt-1.5">
                        {card.value}
                      </p>
                      <p className="text-[11px] text-indigo-300/85 mt-1">
                        {card.sub}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "drive" && (
              <motion.div
                key="desk-drive"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="divide-y divide-white/[0.08]"
              >
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          f.cleaned ? "line-through text-zinc-500" : "text-white"
                        }`}
                      >
                        {f.name}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">{f.meta}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                      <span className="gs-mono text-xs text-zinc-200">
                        {fmtMB(f.sizeMB)}
                      </span>
                      <button
                        onClick={() => toggleFile(f.id)}
                        className={`gs-mono text-[11px] px-3.5 py-1.5 rounded-full border transition ${
                          f.cleaned
                            ? "border-indigo-400 bg-indigo-500 text-white font-medium"
                            : "border-white/20 text-zinc-200 hover:border-indigo-400 hover:text-indigo-200"
                        }`}
                      >
                        {f.cleaned ? "↩ Undo" : "Trash"}
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "senders" && (
              <motion.div
                key="desk-senders"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="divide-y divide-white/[0.08]"
              >
                {senders.map((s) => (
                  <div
                    key={s.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          s.cleaned ? "line-through text-zinc-500" : "text-white"
                        }`}
                      >
                        {s.domain}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">{s.meta}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                      <span className="gs-mono text-xs text-zinc-200">
                        {fmtMB(s.sizeMB)}
                      </span>
                      <button
                        onClick={() => toggleSender(s.id)}
                        className={`gs-mono text-[11px] px-3.5 py-1.5 rounded-full border transition ${
                          s.cleaned
                            ? "border-indigo-400 bg-indigo-500 text-white font-medium"
                            : "border-white/20 text-zinc-200 hover:border-indigo-400 hover:text-indigo-200"
                        }`}
                      >
                        {s.cleaned ? "↩ Undo" : "Trash all"}
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "viewer" && (
              <motion.div
                key="desk-viewer"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                      Final Brand Guidelines + Raw Video Cuts
                    </h3>
                    <span className="gs-mono text-[9px] px-2 py-0.5 rounded-full border border-indigo-400/35 bg-indigo-500/15 text-indigo-300 flex-shrink-0">
                      sandbox=&quot;&quot;
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="gs-mono text-[11px] text-zinc-400 truncate">
                      noreply@wetransfer.com · 24.6 MB
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-lg border border-white/10 overflow-hidden">
                        {(["html", "text"] as const).map((m) => (
                          <button
                            key={m}
                            onClick={() => setViewerMode(m)}
                            className={`gs-mono text-[10px] px-2.5 py-1 uppercase transition ${
                              viewerMode === m
                                ? "bg-white/15 text-white"
                                : "text-zinc-500 hover:text-zinc-200"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setViewerTrashed((v) => !v)}
                        className={`gs-mono text-[10px] px-3 py-1 rounded-lg border transition ${
                          viewerTrashed
                            ? "border-indigo-400 bg-indigo-500 text-white"
                            : "border-white/20 text-zinc-200 hover:border-indigo-400"
                        }`}
                      >
                        {viewerTrashed ? "↩ Undo" : "Trash"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Attachment Preview Bar */}
                <div className="rounded-xl border border-white/10 bg-[#131319] px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="gs-mono text-[10px] px-2 py-1 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-400/25 flex-shrink-0">
                      ZIP
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">
                        Brand_Guidelines_Raw_Cuts.zip
                      </p>
                      <p className="gs-mono text-[10px] text-zinc-400">
                        23.1 MB · Safe binary download
                      </p>
                    </div>
                  </div>
                  <span className="gs-mono text-xs text-zinc-400 flex-shrink-0">
                    ↓
                  </span>
                </div>

                {/* Sandboxed Message Body */}
                <div className="rounded-xl border border-white/[0.08] bg-black/50 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {viewerMode === "html" ? (
                    <p>
                      Download the attachment locally before trashing this 24.6
                      MB email. Rendered in a script-disabled iframe.
                    </p>
                  ) : (
                    <pre className="gs-mono text-[11px] text-zinc-400 whitespace-pre-wrap">
                      Plain text mode · Scripts stripped.
                    </pre>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   5. SYSTEM ARCHITECTURE DATA-FLOW STRIP (High-signal for hiring engineers)
   ────────────────────────────────────────────────────────────────────────── */
const ARCH_NODES = [
  {
    step: "01",
    title: "Browser Client",
    detail: "Zero OAuth tokens exposed",
  },
  {
    step: "02",
    title: "Next.js API Routes",
    detail: "HTTP-only JWT + token refresh",
  },
  {
    step: "03",
    title: "Upstash Redis",
    detail: "SHA-256 per-user cache (5–15m)",
  },
  {
    step: "04",
    title: "Google & Gemini",
    detail: "Drive MD5 · Gmail · Rate-limited AI",
  },
];

export function ArchitectureDiagram() {
  return (
    <div className="relative rounded-3xl border border-white/10 bg-[#0d0d12] p-6 sm:p-7 overflow-hidden">
      <TopSheen />
      <div className="flex items-center justify-between gap-2 mb-6">
        <span className="gs-mono text-[10px] uppercase tracking-[0.22em] text-indigo-300">
          Request &amp; Isolation Flow
        </span>
        <span className="gs-mono text-[10px] text-zinc-500">
          No database persistence of user content
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
        {ARCH_NODES.map((node, idx) => (
          <div key={node.step} className="relative flex items-center gap-3">
            <div className="w-full rounded-2xl border border-white/10 bg-[#13131a] p-4 hover:border-indigo-400/35 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="gs-mono text-[10px] text-indigo-300">
                  {node.step}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/80" />
              </div>
              <p className="text-sm font-medium text-white">{node.title}</p>
              <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                {node.detail}
              </p>
            </div>

            {idx < ARCH_NODES.length - 1 && (
              <span
                aria-hidden
                className="hidden lg:block gs-mono text-xs text-indigo-400/60 flex-shrink-0"
              >
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   6. BEFORE / AFTER ROI TRANSFORMATION STRIP
   ────────────────────────────────────────────────────────────────────────── */
export function BeforeAfterStrip() {
  return (
    <div className="relative rounded-3xl border border-white/12 bg-[#0e0e13] p-5 sm:p-7 overflow-hidden">
      <TopSheen />
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6 items-center">
        {/* Before */}
        <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="gs-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
              Before
            </span>
            <span className="gs-mono text-xs text-zinc-300">94% full</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-[94%] rounded-full bg-zinc-400" />
          </div>
          <p className="gs-mono text-[11px] text-zinc-400">
            14.1 / 15 GB · Quota warnings
          </p>
        </div>

        {/* After */}
        <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/[0.08] p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="gs-mono text-[10px] uppercase tracking-[0.2em] text-indigo-300">
              After 90s sweep
            </span>
            <span className="gs-mono text-xs font-semibold text-white">
              58% · 5.4 GB freed
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300" />
          </div>
          <p className="gs-mono text-[11px] text-indigo-100/80">
            8.7 / 15 GB · Free tier safe
          </p>
        </div>
      </div>
    </div>
  );
}
