"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";

interface GhostNode {
  id: string;
  label: string;
  tag: string;
  sizeMB: number;
  // Percentage coordinates positioned cleanly around the periphery (never over center copy)
  xPct: number;
  yPct: number;
}

const GHOST_NODES: GhostNode[] = [
  {
    id: "g1",
    label: "Wedding_Drone_Copy.mp4",
    tag: "MD5 DUP",
    sizeMB: 520,
    xPct: 12,
    yPct: 16,
  },
  {
    id: "g2",
    label: "Tokyo_Trip_4K_Raw.mov",
    tag: "4K VIDEO",
    sizeMB: 1894,
    xPct: 88,
    yPct: 16,
  },
  {
    id: "g3",
    label: "wetransfer.com (14)",
    tag: "SENDER",
    sizeMB: 342,
    xPct: 10,
    yPct: 52,
  },
  {
    id: "g4",
    label: "MacBook_2022_Backup.zip",
    tag: "ARCHIVE · 2Y+",
    sizeMB: 1147,
    xPct: 90,
    yPct: 52,
  },
  {
    id: "g5",
    label: "Promotions (30d+)",
    tag: "GMAIL",
    sizeMB: 1420,
    xPct: 13,
    yPct: 84,
  },
  {
    id: "g6",
    label: "Q4_Pitch_Deck_v2.pdf",
    tag: "MD5 DUP",
    sizeMB: 290,
    xPct: 87,
    yPct: 84,
  },
];

function fmtMB(mb: number): string {
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb} MB`;
}

export default function XRayHero({
  isSignedIn,
}: {
  isSignedIn: boolean;
}) {
  const stageRef = useRef<HTMLElement | null>(null);
  const pointerActiveRef = useRef(false);
  const targetRef = useRef({ x: 0.12, y: 0.18 });
  const currentRef = useRef({ x: 0.12, y: 0.18 });

  const [cleared, setCleared] = useState<string[]>([]);
  const [sweeping, setSweeping] = useState(false);
  const [lastFreed, setLastFreed] = useState<string | null>(null);

  const totalLimitMB = 15 * 1024;
  const baseUsedMB = 12.84 * 1024;
  const freedMB = GHOST_NODES.filter((n) => cleared.includes(n.id)).reduce(
    (sum, n) => sum + n.sizeMB,
    0
  );
  const currentUsedMB = Math.max(0, baseUsedMB - freedMB);
  const usedPct = Math.round((currentUsedMB / totalLimitMB) * 100);
  const remainingCount = GHOST_NODES.length - cleared.length;

  // GSAP crisp entrance for center hero typography
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gs-xray-in",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  // Zero-re-render 60fps X-ray lens interpolation + idle auto-orbit
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!pointerActiveRef.current) {
        // Sweep across outer peripheral ghost nodes when idle
        const t = (now - startTime) * 0.00055;
        targetRef.current.x = 0.5 - Math.cos(t) * 0.4;
        targetRef.current.y = 0.5 - Math.sin(t * 1.5) * 0.34;
      }

      const ease = pointerActiveRef.current ? 0.16 : 0.05;
      currentRef.current.x +=
        (targetRef.current.x - currentRef.current.x) * ease;
      currentRef.current.y +=
        (targetRef.current.y - currentRef.current.y) * ease;

      const rect = el.getBoundingClientRect();
      const px = currentRef.current.x * rect.width;
      const py = currentRef.current.y * rect.height;

      el.style.setProperty("--mx", `${px.toFixed(1)}px`);
      el.style.setProperty("--my", `${py.toFixed(1)}px`);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerActiveRef.current = true;
    targetRef.current.x = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / rect.width)
    );
    targetRef.current.y = Math.min(
      1,
      Math.max(0, (e.clientY - rect.top) / rect.height)
    );
  };

  const handlePointerLeave = () => {
    pointerActiveRef.current = false;
  };

  const clearNode = (node: GhostNode) => {
    if (cleared.includes(node.id)) return;
    setCleared((prev) => [...prev, node.id]);
    setLastFreed(`+${fmtMB(node.sizeMB)} reclaimed`);
    setTimeout(() => setLastFreed(null), 1800);
  };

  const handleSweepAll = () => {
    if (remainingCount === 0) {
      setCleared([]);
      setLastFreed(null);
      return;
    }

    setSweeping(true);
    const remaining = GHOST_NODES.filter((n) => !cleared.includes(n.id));
    remaining.forEach((node, idx) => {
      setTimeout(() => {
        setCleared((prev) =>
          prev.includes(node.id) ? prev : [...prev, node.id]
        );
      }, 140 + idx * 110);
    });

    setTimeout(() => {
      setSweeping(false);
      setLastFreed("5.61 GB reclaimed · 30-day Trash");
    }, 240 + remaining.length * 110);
  };

  return (
    <section
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[82vh] flex items-center justify-center px-6 py-24 md:py-28 overflow-hidden select-none"
      style={
        {
          "--mx": "220px",
          "--my": "180px",
        } as React.CSSProperties
      }
    >
      {/* 1. Base Subtle Technical Grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 75% 75% at 50% 50%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 75% at 50% 50%, black 35%, transparent 100%)",
        }}
      />

      {/* 2. Glowing X-Ray Scanner Spotlight Underlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(290px circle at var(--mx) var(--my), rgba(99, 102, 241, 0.22), rgba(99, 102, 241, 0.06) 45%, transparent 72%)",
        }}
      />

      {/* 3. Illuminated Indigo Grid Inside the X-Ray Beam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(129,140,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(129,140,248,0.16) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(220px circle at var(--mx) var(--my), black 0%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(220px circle at var(--mx) var(--my), black 0%, transparent 75%)",
        }}
      />

      {/* 4. Reticle Ring Tracking the X-Ray Beam */}
      <div
        aria-hidden
        className="pointer-events-none hidden md:flex items-center justify-center absolute w-[260px] h-[260px] rounded-full border border-indigo-400/25"
        style={{
          left: "var(--mx)",
          top: "var(--my)",
          transform: "translate(-50%, -50%)",
          boxShadow: "inset 0 0 40px rgba(99,102,241,0.12)",
        }}
      >
        <div className="w-2 h-2 rounded-full border border-indigo-300/60" />
        <span className="absolute -bottom-6 gs-mono text-[9px] tracking-[0.25em] uppercase text-indigo-300/70">
          X-RAY SCAN
        </span>
      </div>

      {/* 5. Horizontal Laser Sweep Animation (when clicking "Sweep all ghosts") */}
      <AnimatePresence>
        {sweeping && (
          <motion.div
            initial={{ x: "-100%", opacity: 0.9 }}
            animate={{ x: "100%", opacity: 0.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-40 z-30"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(129,140,248,0.45), rgba(255,255,255,0.6), transparent)",
            }}
          />
        )}
      </AnimatePresence>

      {/* 6A. LAYER A — Dormant Ghost Wireframes (barely visible outside X-Ray lens) */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        {GHOST_NODES.map((node) => {
          const isCleared = cleared.includes(node.id);
          if (isCleared) return null;
          return (
            <div
              key={`dim-${node.id}`}
              style={{
                left: `${node.xPct}%`,
                top: `${node.yPct}%`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute rounded-xl border border-dashed border-white/[0.12] bg-white/[0.015] px-3 py-2 w-[176px] xl:w-[210px] opacity-40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="gs-mono text-[9px] text-zinc-500">
                  {node.tag}
                </span>
                <span className="gs-mono text-[10px] text-zinc-500">
                  {fmtMB(node.sizeMB)}
                </span>
              </div>
              <p className="gs-mono text-[11px] text-zinc-500 truncate mt-1">
                {node.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* 6B. LAYER B — X-Ray Illuminated Interactive Ghost Nodes (Pixel-aligned with Layer A) */}
      <div
        className="absolute inset-0 hidden md:block z-20 pointer-events-none"
        style={{
          maskImage:
            "radial-gradient(260px circle at var(--mx) var(--my), black 32%, rgba(0,0,0,0.45) 70%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(260px circle at var(--mx) var(--my), black 32%, rgba(0,0,0,0.45) 70%, transparent 100%)",
        }}
      >
        <AnimatePresence>
          {GHOST_NODES.map((node) => {
            const isCleared = cleared.includes(node.id);
            if (isCleared) return null;
            return (
              <div
                key={`lit-wrap-${node.id}`}
                style={{
                  left: `${node.xPct}%`,
                  top: `${node.yPct}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute pointer-events-none"
              >
                <motion.button
                  type="button"
                  onClick={() => clearNode(node)}
                  initial={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.78, filter: "blur(6px)" }}
                  transition={{ duration: 0.3 }}
                  className="pointer-events-auto block text-left rounded-xl border border-indigo-400/70 bg-[#121224]/95 px-3 py-2 w-[176px] xl:w-[210px] shadow-[0_0_34px_rgba(99,102,241,0.4)] hover:border-white hover:scale-[1.03] transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="gs-mono text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/30">
                      {node.tag}
                    </span>
                    <span className="gs-mono text-[10px] font-semibold text-white">
                      {fmtMB(node.sizeMB)}
                    </span>
                  </div>
                  <p className="gs-mono text-[11px] text-white truncate mt-1.5">
                    {node.label}
                  </p>
                  <p className="gs-mono text-[9px] text-indigo-300 mt-1 group-hover:text-white">
                    Click to trash →
                  </p>
                </motion.button>
              </div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 7. CENTER HERO CONTENT — Authoritative, Clean, Zero Overlap */}
      <div className="relative z-20 max-w-xl mx-auto text-center space-y-6 select-text">
        <div className="gs-xray-in flex justify-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 text-xs text-indigo-200">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span className="hidden md:inline">
              Move cursor to X-ray · Click any ghost to trash
            </span>
            <span className="md:hidden">
              Tap any ghost file to trash
            </span>
          </span>
        </div>

        <h1 className="gs-xray-in gs-syne text-4xl sm:text-6xl md:text-[64px] font-bold tracking-[-0.03em] leading-[1.03] text-white">
          Your storage is full of{" "}
          <span className="bg-gradient-to-r from-indigo-300 via-indigo-400 to-white bg-clip-text text-transparent">
            ghosts.
          </span>
        </h1>

        <p className="gs-xray-in text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md mx-auto">
          Find MD5 Drive dupes, heavy senders, and forgotten videos. Clean
          safely via 30-day Trash.
        </p>

        {/* Primary CTAs */}
        <div className="gs-xray-in flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/dashboard?demo=true"
            className="px-7 py-3.5 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition shadow-[0_0_30px_rgba(255,255,255,0.16)]"
          >
            Try interactive demo →
          </Link>
          <Link
            href={isSignedIn ? "/dashboard" : "/signin"}
            className="px-7 py-3.5 rounded-full border border-white/20 bg-black/50 text-white text-sm font-medium hover:border-indigo-400/50 hover:bg-indigo-500/10 transition"
          >
            {isSignedIn ? "Open dashboard" : "Connect Google"}
          </Link>
        </div>

        {/* Mobile Interactive Ghost Files Deck (< md only) */}
        <div className="gs-xray-in md:hidden relative pt-2">
          <div className="relative rounded-2xl border border-indigo-400/20 bg-[#0c0c13]/80 p-3 overflow-hidden">
            {/* Auto-sweeping X-Ray scan beam on mobile */}
            <motion.div
              aria-hidden
              animate={{ x: ["-120%", "220%"] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(129,140,248,0.22), transparent)",
              }}
            />

            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="gs-mono text-[9px] tracking-[0.2em] uppercase text-indigo-300">
                ● X-Ray Detected ({remainingCount})
              </span>
              <span className="gs-mono text-[9px] text-zinc-400">
                Tap to trash
              </span>
            </div>

            {remainingCount > 0 ? (
              <div className="grid grid-cols-2 gap-2 relative z-20">
                <AnimatePresence mode="popLayout">
                  {GHOST_NODES.filter((n) => !cleared.includes(n.id)).map(
                    (node) => (
                      <motion.button
                        key={`mob-${node.id}`}
                        layout
                        type="button"
                        onClick={() => clearNode(node)}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{
                          opacity: 0,
                          scale: 0.78,
                          filter: "blur(6px)",
                        }}
                        transition={{ duration: 0.28 }}
                        className="text-left rounded-xl border border-indigo-400/35 bg-[#121222]/90 px-3 py-2.5 active:scale-95 transition"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="gs-mono text-[8px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 truncate">
                            {node.tag}
                          </span>
                          <span className="gs-mono text-[10px] font-semibold text-white flex-shrink-0">
                            {fmtMB(node.sizeMB)}
                          </span>
                        </div>
                        <p className="gs-mono text-[10px] text-zinc-100 truncate mt-1.5">
                          {node.label}
                        </p>
                      </motion.button>
                    )
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="py-4 text-center gs-mono text-[11px] text-indigo-200">
                ✓ All ghost files moved to 30-day Trash
              </div>
            )}
          </div>
        </div>

        {/* Live Interactive Quota Meter Dock */}
        <div className="gs-xray-in pt-4 max-w-md mx-auto">
          <div className="relative rounded-2xl border border-white/12 bg-[#0e0e14]/90 backdrop-blur-xl px-5 py-4 text-left shadow-[0_18px_60px_rgba(0,0,0,0.75)]">
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-5 right-5 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(165,180,252,0.45), transparent)",
              }}
            />

            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="gs-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  Live Quota
                </span>
                <span className="gs-mono text-xs font-semibold text-white">
                  {fmtMB(Math.round(currentUsedMB))} / 15 GB
                </span>
              </div>

              <span className="gs-mono text-xs font-semibold text-indigo-300">
                {usedPct}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-200"
                animate={{ width: `${usedPct}%` }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="gs-mono text-[11px] text-zinc-400 truncate">
                {lastFreed
                  ? lastFreed
                  : remainingCount > 0
                  ? `${remainingCount} hidden ghost files detected`
                  : "All 5.61 GB moved to 30-day Trash"}
              </span>

              <button
                type="button"
                onClick={handleSweepAll}
                className="gs-mono text-[11px] px-3 py-1 rounded-full border border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500 hover:text-white transition flex-shrink-0"
              >
                {remainingCount > 0 ? "✦ Sweep ghosts" : "↺ Reset"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
