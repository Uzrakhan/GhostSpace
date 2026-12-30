"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GhostLogo from "@/components/GhostLogo";

function TopSheen() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-6 right-6 h-px z-20"
      style={{
        background:
          "linear-gradient(90deg, transparent, rgba(165,180,252,0.5), transparent)",
      }}
    />
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   1. AI COPILOT MOBILE VIDEO REEL (Non-interactive, auto-playing Awwwards reel)
   ────────────────────────────────────────────────────────────────────────── */
const MOBILE_SCENES = [
  {
    prompt: "Why is my storage full?",
    scanning: "Scanning 14 Drive files · 120 senders…",
    reply:
      "You're at 86% (12.8 / 15 GB). Two zero-risk wins recover 2.54 GB immediately:",
    chips: [
      { label: "MD5 Drive Dupes", size: "1.12 GB" },
      { label: "Promos 30d+", size: "1.42 GB" },
    ],
    footer: "✓ 2.54 GB plan ready · 30-day Trash",
  },
  {
    prompt: "Which sender uses most space?",
    scanning: "Ranking sender domains by attachment bytes…",
    reply:
      "wetransfer.com leads your inbox across 14 heavy emails. Top space hogs:",
    chips: [
      { label: "wetransfer.com", size: "342 MB" },
      { label: "figma.com", size: "268 MB" },
    ],
    footer: "✓ Reversible via Gmail /untrash",
  },
];

// Timeline phases inside each 9.5s scene:
// 0: typing prompt | 1: prompt sent + AI thinking | 2: AI streams card | 3: plan confirmed
export function AICopilotReel() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);
  const [typedLen, setTypedLen] = useState(0);

  const scene = MOBILE_SCENES[sceneIdx];

  useEffect(() => {
    setPhase(0);
    setTypedLen(0);

    const t1 = setTimeout(() => setPhase(1), 2100);
    const t2 = setTimeout(() => setPhase(2), 3800);
    const t3 = setTimeout(() => setPhase(3), 6600);
    const tNext = setTimeout(() => {
      setSceneIdx((prev) => (prev + 1) % MOBILE_SCENES.length);
    }, 9400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tNext);
    };
  }, [sceneIdx]);

  // Character-by-character typing during phase 0
  useEffect(() => {
    if (phase !== 0) return;
    const text = scene.prompt;
    let i = 0;
    const iv = setInterval(() => {
      i += 1;
      setTypedLen(i);
      if (i >= text.length) clearInterval(iv);
    }, Math.max(45, Math.floor(1550 / text.length)));
    return () => clearInterval(iv);
  }, [phase, scene.prompt]);

  return (
    <div className="flex flex-col items-center relative select-none pointer-events-none">
      {/* Subtle studio backlight */}
      <div
        aria-hidden
        className="absolute -inset-6 rounded-full blur-3xl opacity-35"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.26) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-[264px] rounded-[36px] border border-white/15 bg-[#0b0b10] p-2.5 shadow-[0_36px_100px_rgba(0,0,0,0.92)]">
        <TopSheen />
        <div className="rounded-[28px] overflow-hidden border border-white/10 bg-[#08080c] flex flex-col h-[410px] relative">
          {/* Status + App Bar */}
          <div className="px-4 pt-2.5 pb-2.5 bg-[#101018] border-b border-white/[0.08]">
            <div className="flex items-center justify-between text-[9px] gs-mono text-zinc-400 mb-2">
              <span>9:41</span>
              <div className="w-12 h-3 rounded-full bg-black border border-white/10" />
              <span>5G</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GhostLogo size={18} />
                <span className="text-[11px] font-semibold text-white">
                  GhostSpace AI
                </span>
              </div>
              <span className="gs-mono text-[8px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                GEMINI
              </span>
            </div>
          </div>

          {/* Cinematic Motion Chat Stage */}
          <motion.div
            animate={{ scale: phase >= 2 ? 1.015 : 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 p-3.5 flex flex-col justify-between overflow-hidden"
          >
            <div className="space-y-3 pt-1">
              {/* Sent User Bubble */}
              <AnimatePresence>
                {phase >= 1 && (
                  <motion.div
                    key={`u-${sceneIdx}`}
                    initial={{ opacity: 0, y: 14, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="ml-auto max-w-[86%] rounded-2xl rounded-br-sm bg-indigo-500 text-white px-3.5 py-2 text-[11px] font-medium shadow-[0_6px_24px_rgba(99,102,241,0.35)]"
                  >
                    {scene.prompt}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Thinking Wave (Phase 1) */}
              <AnimatePresence mode="wait">
                {phase === 1 && (
                  <motion.div
                    key={`think-${sceneIdx}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="mr-auto rounded-2xl rounded-bl-sm bg-[#13131d] border border-indigo-400/25 px-3.5 py-2.5 space-y-2 max-w-[92%]"
                  >
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            delay: dot * 0.16,
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                        />
                      ))}
                      <span className="gs-mono text-[9px] text-indigo-300 ml-1">
                        Analyzing
                      </span>
                    </div>
                    <p className="gs-mono text-[9px] text-zinc-400 leading-snug">
                      {scene.scanning}
                    </p>
                  </motion.div>
                )}

                {/* Streamed AI Response Card (Phase 2 & 3) */}
                {phase >= 2 && (
                  <motion.div
                    key={`ans-${sceneIdx}`}
                    initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="mr-auto max-w-[96%] rounded-2xl rounded-bl-sm bg-[#13131d] border border-white/12 p-3 space-y-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
                  >
                    <p className="text-[11px] text-zinc-100 leading-relaxed">
                      {scene.reply}
                    </p>

                    <div className="space-y-1.5">
                      {scene.chips.map((c, idx) => (
                        <motion.div
                          key={c.label}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.18 + idx * 0.14 }}
                          className="flex items-center justify-between rounded-lg bg-black/50 border border-white/[0.08] px-2.5 py-1.5"
                        >
                          <span className="gs-mono text-[10px] text-zinc-200">
                            {c.label}
                          </span>
                          <span className="gs-mono text-[10px] font-semibold text-indigo-300">
                            {c.size}
                          </span>
                        </motion.div>
                      ))}
                    </div>

                    <AnimatePresence>
                      {phase >= 3 && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className="rounded-lg bg-indigo-500/20 border border-indigo-400/40 px-2.5 py-1.5 gs-mono text-[9px] text-indigo-200 text-center"
                        >
                          {scene.footer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Simulated Composer Bar */}
            <div className="pt-2 border-t border-white/[0.08]">
              <div className="rounded-xl border border-white/12 bg-[#111119] px-3 py-2 flex items-center justify-between gap-2">
                <span className="gs-mono text-[10px] text-zinc-200 truncate">
                  {phase === 0 ? (
                    <>
                      {scene.prompt.slice(0, typedLen)}
                      <span className="inline-block w-1.5 h-3 bg-indigo-400 ml-0.5 align-middle animate-pulse" />
                    </>
                  ) : (
                    <span className="text-zinc-500">Ask GhostSpace AI…</span>
                  )}
                </span>
                <motion.span
                  animate={
                    phase === 0 && typedLen >= scene.prompt.length
                      ? { scale: [1, 0.84, 1.1, 1] }
                      : {}
                  }
                  className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] text-white flex-shrink-0"
                >
                  ↑
                </motion.span>
              </div>
            </div>
          </motion.div>

          {/* Subtle Video Reel Progress Bar */}
          <div className="h-[2px] w-full bg-white/[0.06] overflow-hidden">
            <motion.div
              key={`mob-prog-${sceneIdx}`}
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 9.4, ease: "linear" }}
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-300"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   2. HOW IT WORKS — Auto-Cycling Audit Reel (Non-interactive, synced scan)
   ────────────────────────────────────────────────────────────────────────── */
type AuditCategory = "dupes" | "senders" | "promos";

const AUDIT_ORDER: AuditCategory[] = ["dupes", "senders", "promos"];

const AUDIT_REEL: Record<
  AuditCategory,
  {
    label: string;
    total: string;
    items: Array<{ title: string; meta: string; size: string }>;
  }
> = {
  dupes: {
    label: "MD5 Dupes",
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
    label: "Senders",
    total: "825 MB",
    items: [
      { title: "wetransfer.com", meta: "14 emails · Attachments", size: "342 MB" },
      { title: "figma.com", meta: "19 emails · Exports", size: "268 MB" },
      { title: "adobe.com", meta: "27 emails · Creative Cloud", size: "215 MB" },
    ],
  },
  promos: {
    label: "Promos",
    total: "1.71 GB",
    items: [
      { title: "Promotions (30d+)", meta: "Expired offers", size: "1.42 GB" },
      { title: "Spam folder", meta: "194 messages", size: "290 MB" },
      { title: "Large attachments", meta: "5 MB+ emails", size: "840 MB" },
    ],
  },
};

export function AuditMotionShowcase() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => {
      setIdx((p) => (p + 1) % AUDIT_ORDER.length);
    }, 3800);
    return () => clearInterval(iv);
  }, []);

  const tab = AUDIT_ORDER[idx];
  const current = AUDIT_REEL[tab];

  return (
    <div className="relative rounded-3xl border border-white/12 bg-[#0f0f14] p-6 sm:p-7 overflow-hidden select-none pointer-events-none">
      <TopSheen />

      {/* Subtle vertical scanning sweep */}
      <motion.div
        key={`scan-${tab}`}
        initial={{ y: "-20%", opacity: 0 }}
        animate={{ y: "120%", opacity: [0, 0.55, 0] }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
        style={{
          background:
            "linear-gradient(180deg, transparent, rgba(99,102,241,0.18), transparent)",
        }}
      />

      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-black border border-white/10">
          {AUDIT_ORDER.map((t) => (
            <div
              key={t}
              className={`relative text-xs px-3.5 py-1.5 rounded-full font-medium ${
                tab === t ? "text-white" : "text-zinc-500"
              }`}
            >
              {tab === t && (
                <motion.span
                  layoutId="audit-reel-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute inset-0 rounded-full bg-indigo-500"
                />
              )}
              <span className="relative z-10">{AUDIT_REEL[t].label}</span>
            </div>
          ))}
        </div>

        <span className="gs-mono text-xs text-indigo-300">{current.total}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="divide-y divide-white/[0.08]"
        >
          {current.items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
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
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Thin progress line */}
      <div className="mt-5 h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          key={`audit-bar-${idx}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 3.8, ease: "linear" }}
          className="h-full bg-indigo-400"
        />
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   3. DESKTOP PRODUCT VIDEO REEL (Awwwards / Screen Studio choreographed loop)
   Non-interactive! Features animated macOS cursor + click ripples + live zoom.
   ────────────────────────────────────────────────────────────────────────── */
type ReelScene = 0 | 1 | 2 | 3;

const REEL_CHAPTERS = [
  { id: 0 as ReelScene, short: "Overview", label: "Overview", url: "dashboard" },
  { id: 1 as ReelScene, short: "Dupes", label: "MD5 Dupes", url: "dashboard#duplicates" },
  { id: 2 as ReelScene, short: "Senders", label: "Senders", url: "dashboard#senders" },
  { id: 3 as ReelScene, short: "Viewer", label: "Email Viewer", url: "email?id=msg_l1" },
];

function StudioCursor({
  x,
  y,
  clicking,
}: {
  x: string;
  y: string;
  clicking: boolean;
}) {
  return (
    <motion.div
      aria-hidden
      animate={{ left: x, top: y }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute z-40 hidden sm:block"
      style={{ transform: "translate(-4px, -4px)" }}
    >
      {/* Click Ripple */}
      <AnimatePresence>
        {clicking && (
          <motion.span
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute -left-2 -top-2 w-7 h-7 rounded-full border-2 border-indigo-400 bg-indigo-400/20"
          />
        )}
      </AnimatePresence>

      {/* Precision macOS-style vector pointer */}
      <motion.svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        animate={{ scale: clicking ? 0.86 : 1 }}
        transition={{ duration: 0.14 }}
        className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
      >
        <path
          d="M5 3L19 12.2L12.3 13.7L9.3 20L5 3Z"
          fill="#ffffff"
          stroke="#09090d"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.div>
  );
}

export function DesktopProductReel() {
  const [scene, setScene] = useState<ReelScene>(0);
  const [subStep, setSubStep] = useState(0);
  const [clicking, setClicking] = useState(false);

  // Full 16-second choreographed 4-scene loop
  useEffect(() => {
    setSubStep(0);
    setClicking(false);

    const timers: ReturnType<typeof setTimeout>[] = [];
    const triggerClick = (ms: number) => {
      timers.push(
        setTimeout(() => {
          setClicking(true);
          timers.push(setTimeout(() => setClicking(false), 380));
        }, ms)
      );
    };

    if (scene === 0) {
      // Overview: cursor moves to Drive & Dupes sidebar item and clicks
      timers.push(setTimeout(() => setSubStep(1), 1600));
      triggerClick(2900);
      timers.push(setTimeout(() => setScene(1), 3500));
    } else if (scene === 1) {
      // MD5 Dupes: cursor moves to Trash on Wedding_Drone_Copy.mp4 -> clicks -> quota drops -> moves to Senders
      timers.push(setTimeout(() => setSubStep(1), 900));
      triggerClick(1900);
      timers.push(setTimeout(() => setSubStep(2), 2050)); // trashed!
      timers.push(setTimeout(() => setSubStep(3), 3200)); // cursor to Senders
      triggerClick(3900);
      timers.push(setTimeout(() => setScene(2), 4300));
    } else if (scene === 2) {
      // Senders: cursor clicks Trash all on wetransfer.com -> quota drops -> moves to Email Viewer
      timers.push(setTimeout(() => setSubStep(1), 900));
      triggerClick(1900);
      timers.push(setTimeout(() => setSubStep(2), 2050));
      timers.push(setTimeout(() => setSubStep(3), 3100));
      triggerClick(3800);
      timers.push(setTimeout(() => setScene(3), 4200));
    } else {
      // Sandboxed Email Viewer: highlight attachment -> toggle TEXT preview -> loop back
      timers.push(setTimeout(() => setSubStep(1), 1100));
      triggerClick(2300);
      timers.push(setTimeout(() => setSubStep(2), 2450));
      timers.push(setTimeout(() => setScene(0), 4200));
    }

    return () => timers.forEach(clearTimeout);
  }, [scene]);

  // Derived visual state across the reel
  const dupeTrashed = (scene === 1 && subStep >= 2) || scene >= 2;
  const senderTrashed = (scene === 2 && subStep >= 2) || scene >= 3;
  const pct = senderTrashed ? 79 : dupeTrashed ? 82 : 86;
  const usedLabel = senderTrashed
    ? "11.98 GB"
    : dupeTrashed
    ? "12.32 GB"
    : "12.84 GB";

  // Choreographed cursor coordinates (% inside desktop frame)
  const cursorPos = (() => {
    if (scene === 0) {
      return subStep === 0
        ? { x: "56%", y: "48%" }
        : { x: "13%", y: "39%" }; // sidebar: MD5 Dupes
    }
    if (scene === 1) {
      if (subStep === 0) return { x: "13%", y: "39%" };
      if (subStep <= 2) return { x: "86%", y: "34%" }; // Trash button on row 1
      return { x: "13%", y: "51%" }; // sidebar: Senders
    }
    if (scene === 2) {
      if (subStep === 0) return { x: "13%", y: "51%" };
      if (subStep <= 2) return { x: "85%", y: "34%" }; // Trash all on wetransfer
      return { x: "13%", y: "63%" }; // sidebar: Email Viewer
    }
    if (subStep === 0) return { x: "54%", y: "54%" }; // attachment card
    return { x: "85%", y: "30%" }; // HTML/TEXT badge
  })();

  // Subtle Screen Studio camera zoom on action moments
  const cameraScale =
    (scene === 1 && subStep === 2) || (scene === 2 && subStep === 2)
      ? 1.025
      : 1;

  return (
    <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/12 bg-[#0b0b10] shadow-[0_36px_110px_rgba(0,0,0,0.9)] select-none pointer-events-none">
      <TopSheen />

      {/* Browser Chrome */}
      <div className="px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-[#121219] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        </div>

        <span className="gs-mono text-[11px] text-zinc-400 truncate hidden sm:inline">
          ghost-space.vercel.app/{REEL_CHAPTERS[scene].url}
        </span>
        <span className="gs-mono text-[10px] text-zinc-300 truncate sm:hidden">
          /{REEL_CHAPTERS[scene].url}
        </span>

        <span className="inline-flex items-center gap-1.5 gs-mono text-[9px] uppercase tracking-[0.16em] text-indigo-300 flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          Preview
        </span>
      </div>

      {/* Mobile Compact Live Quota Bar (< md only — replaces cramped sidebar) */}
      <div className="md:hidden px-4 py-3 border-b border-white/[0.08] bg-[#09090d] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="gs-mono text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/35 text-indigo-200">
            0{scene + 1} · {REEL_CHAPTERS[scene].label}
          </span>
          <span className="gs-mono text-[10px] text-zinc-300">
            {usedLabel} / 15 GB ·{" "}
            <strong className="text-indigo-300">{pct}%</strong>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Video Stage with Cinematic Camera Zoom + Animated Studio Cursor */}
      <div className="relative overflow-hidden">
        <StudioCursor x={cursorPos.x} y={cursorPos.y} clicking={clicking} />

        <motion.div
          animate={{ scale: cameraScale }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid md:grid-cols-12 min-h-[290px] sm:min-h-[345px] origin-center"
        >
          {/* Desktop Sidebar (hidden on mobile to prevent cramped duplicate nav) */}
          <div className="hidden md:flex md:col-span-3 border-r border-white/[0.08] bg-[#09090d] p-5 flex-col justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              {REEL_CHAPTERS.map((ch) => (
                <div
                  key={ch.id}
                  className={`relative text-left text-xs px-3.5 py-2 rounded-xl font-medium transition-colors ${
                    scene === ch.id ? "text-white" : "text-zinc-500"
                  }`}
                >
                  {scene === ch.id && (
                    <motion.span
                      layoutId="desktop-reel-nav"
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded-xl bg-indigo-500"
                    />
                  )}
                  <span className="relative z-10 truncate block">
                    {ch.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Live Quota Meter */}
            <div className="pt-4 border-t border-white/[0.08]">
              <div className="flex justify-between gs-mono text-[10px] text-zinc-400 mb-1.5">
                <span>{usedLabel} / 15 GB</span>
                <span className="text-indigo-300 font-semibold">{pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>

          {/* Main Scene Canvas */}
          <div className="md:col-span-9 p-4 sm:p-6 lg:p-8 bg-[#0c0c11]">
            <AnimatePresence mode="wait">
              {scene === 0 && (
                <motion.div
                  key="r-ov"
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4 sm:space-y-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="gs-mono text-[10px] uppercase tracking-[0.2em] text-indigo-400">
                        Live Scan
                      </p>
                      <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">
                        Storage Overview
                      </h3>
                    </div>
                    <span className="gs-mono text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300 flex-shrink-0">
                      ⚡ Redis
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {[
                      {
                        label: "Google Drive",
                        value: "6.48 GB",
                        sub: "14 files",
                        span: "",
                      },
                      {
                        label: "MD5 Dupes",
                        value: "1.12 GB",
                        sub: "3 groups",
                        span: "",
                      },
                      {
                        label: "Top Senders",
                        value: "804 MB",
                        sub: "3 domains",
                        span: "col-span-2 sm:col-span-1",
                      },
                    ].map((card, i) => (
                      <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.1 }}
                        className={`rounded-2xl border border-white/10 bg-[#12121a] p-4 sm:p-5 ${card.span}`}
                      >
                        <p className="text-xs text-zinc-400">{card.label}</p>
                        <p className="text-xl sm:text-2xl font-bold text-white mt-1.5">
                          {card.value}
                        </p>
                        <p className="text-xs text-indigo-300/80 mt-1">
                          {card.sub}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {scene === 1 && (
                <motion.div
                  key="r-dupes"
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      Exact MD5 Duplicates
                    </h3>
                    <AnimatePresence>
                      {dupeTrashed && (
                        <motion.span
                          initial={{ opacity: 0, y: 6, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          className="gs-mono text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 flex-shrink-0"
                        >
                          −520 MB freed
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="divide-y divide-white/[0.08]">
                    {[
                      {
                        name: "Wedding_Drone_Copy.mp4",
                        meta: "MD5: 8f3c…a901 · 2 copies",
                        size: "520 MB",
                        cleared: dupeTrashed,
                      },
                      {
                        name: "RAW_Photos_Export (1).zip",
                        meta: "MD5: 4b1d…c204 · 2 copies",
                        size: "310 MB",
                        cleared: false,
                      },
                      {
                        name: "Q4_Investor_Pitch_Deck_v2.pdf",
                        meta: "MD5: 9e7a…f118 · 3 copies",
                        size: "290 MB",
                        cleared: false,
                      },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-xs sm:text-sm font-medium truncate transition ${
                              row.cleared
                                ? "line-through text-zinc-500"
                                : "text-white"
                            }`}
                          >
                            {row.name}
                          </p>
                          <p className="gs-mono text-[10px] text-zinc-400 mt-0.5 truncate">
                            {row.meta}
                          </p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                          <span className="gs-mono text-xs text-zinc-200">
                            {row.size}
                          </span>
                          <span
                            className={`gs-mono text-[10px] px-3 py-1 rounded-full border transition ${
                              row.cleared
                                ? "border-indigo-400 bg-indigo-500 text-white"
                                : "border-white/20 text-zinc-200"
                            }`}
                          >
                            {row.cleared ? "Trashed ✓" : "Trash"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {scene === 2 && (
                <motion.div
                  key="r-senders"
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      Heavy Gmail Senders
                    </h3>
                    <AnimatePresence>
                      {senderTrashed && (
                        <motion.span
                          initial={{ opacity: 0, y: 6, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          className="gs-mono text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 flex-shrink-0"
                        >
                          −342 MB freed
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="divide-y divide-white/[0.08]">
                    {[
                      {
                        domain: "wetransfer.com",
                        meta: "14 emails · Attachments",
                        size: "342 MB",
                        cleared: senderTrashed,
                      },
                      {
                        domain: "figma.com",
                        meta: "19 emails · Exports",
                        size: "268 MB",
                        cleared: false,
                      },
                      {
                        domain: "amazon.com",
                        meta: "186 emails · Promotions",
                        size: "194 MB",
                        cleared: false,
                      },
                    ].map((s) => (
                      <div
                        key={s.domain}
                        className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-xs sm:text-sm font-medium truncate transition ${
                              s.cleared
                                ? "line-through text-zinc-500"
                                : "text-white"
                            }`}
                          >
                            {s.domain}
                          </p>
                          <p className="gs-mono text-[10px] text-zinc-400 mt-0.5">
                            {s.meta}
                          </p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                          <span className="gs-mono text-xs text-zinc-200">
                            {s.size}
                          </span>
                          <span
                            className={`gs-mono text-[10px] px-3 py-1 rounded-full border transition ${
                              s.cleared
                                ? "border-indigo-400 bg-indigo-500 text-white"
                                : "border-white/20 text-zinc-200"
                            }`}
                          >
                            {s.cleared ? "Trashed ✓" : "Trash all"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {scene === 3 && (
                <motion.div
                  key="r-viewer"
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                        Final Brand Guidelines + Video Cuts
                      </h3>
                      <p className="gs-mono text-[10px] text-zinc-400 mt-0.5 truncate">
                        noreply@wetransfer.com · 24.6 MB
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="gs-mono text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/35 text-indigo-300">
                        sandbox=&quot;&quot;
                      </span>
                      <span className="gs-mono text-[10px] px-2.5 py-0.5 rounded-md border border-white/15 bg-white/[0.06] text-white uppercase">
                        {subStep >= 2 ? "TEXT" : "HTML"}
                      </span>
                    </div>
                  </div>

                  <motion.div
                    animate={{
                      borderColor:
                        subStep === 1
                          ? "rgba(129,140,248,0.65)"
                          : "rgba(255,255,255,0.1)",
                    }}
                    className="rounded-xl border bg-[#13131c] px-3.5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="gs-mono text-[10px] px-2 py-1 rounded-md bg-indigo-500/20 text-indigo-300 flex-shrink-0">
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
                    <span className="gs-mono text-xs text-indigo-300 flex-shrink-0">
                      ↓
                    </span>
                  </motion.div>

                  <div className="rounded-xl border border-white/[0.08] bg-black/50 p-3.5 text-xs text-zinc-300 leading-relaxed">
                    {subStep >= 2
                      ? "Plain text mode · Scripts and tracking pixels stripped."
                      : "Inspect and download heavy attachments safely before trashing."}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* 4-Chapter Video Timeline Scrubber Bar */}
      <div className="px-4 sm:px-5 py-2.5 border-t border-white/[0.08] bg-[#0e0e14] grid grid-cols-4 gap-2">
        {REEL_CHAPTERS.map((ch) => {
          const isActive = scene === ch.id;
          const isDone = scene > ch.id;
          return (
            <div key={ch.id} className="space-y-1 min-w-0">
              <div className="h-[2px] rounded-full bg-white/10 overflow-hidden">
                {isDone && <div className="h-full w-full bg-indigo-400/70" />}
                {isActive && (
                  <motion.div
                    key={`ch-prog-${scene}`}
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: scene === 0 ? 3.5 : 4.2,
                      ease: "linear",
                    }}
                    className="h-full bg-indigo-400"
                  />
                )}
              </div>
              <p
                className={`gs-mono text-[9px] truncate ${
                  isActive ? "text-indigo-300" : "text-zinc-500"
                }`}
              >
                <span className="hidden sm:inline">
                  0{ch.id + 1} · {ch.label}
                </span>
                <span className="sm:hidden">{ch.short}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   4. SYSTEM ARCHITECTURE DATA-FLOW STRIP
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
        <span className="gs-mono text-[10px] text-zinc-500 hidden sm:inline">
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
   5. BEFORE / AFTER ROI TRANSFORMATION STRIP
   ────────────────────────────────────────────────────────────────────────── */
export function BeforeAfterStrip() {
  return (
    <div className="relative rounded-3xl border border-white/12 bg-[#0e0e13] p-5 sm:p-7 overflow-hidden">
      <TopSheen />
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6 items-center">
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
