"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { motion } from "framer-motion";
import GhostLogo from "@/components/GhostLogo";
import XRayHero from "@/components/landing/XRayHero";
import {
  AIChatPhoneDemo,
  InteractiveBreakdownCard,
  DesktopAppShowcase,
  ArchitectureDiagram,
  BeforeAfterStrip,
} from "@/components/landing/ProductShowcase";

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.75, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { data: session } = useSession();

  return (
    <main className="relative min-h-screen bg-[#08080a] text-zinc-100 overflow-x-hidden">
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[960px] h-[440px]"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(99, 102, 241, 0.14) 0%, transparent 68%)",
        }}
      />

      {/* ── NAVBAR ── */}
      <nav
        className="sticky top-0 z-40 border-b border-white/[0.08]"
        style={{
          backdropFilter: "blur(18px)",
          backgroundColor: "rgba(8, 8, 10, 0.88)",
        }}
      >
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white font-semibold"
          >
            <GhostLogo size={28} />
            <span className="gs-syne text-sm font-bold tracking-tight">
              GhostSpace
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-xs text-zinc-400">
            <Link href="#ai-copilot" className="hover:text-white transition">
              AI
            </Link>
            <Link href="#how-it-works" className="hover:text-white transition">
              Audit
            </Link>
            <Link href="#web-app" className="hover:text-white transition">
              App
            </Link>
            <Link href="#security" className="hover:text-white transition">
              Security
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-xs px-4 py-2 rounded-full bg-white text-black font-semibold hover:bg-zinc-200 transition"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-xs text-zinc-400 hover:text-white transition"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="text-xs text-zinc-400 hover:text-white transition"
                >
                  Sign in
                </Link>
                <Link
                  href="/dashboard?demo=true"
                  className="text-xs px-4 py-2 rounded-full bg-white text-black font-semibold hover:bg-zinc-200 transition"
                >
                  Live demo
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── SECTION 1: X-RAY GHOST SCANNER HERO ── */}
      <XRayHero isSignedIn={Boolean(session)} />

      {/* ── SECTION 2: AI COPILOT ── */}
      <section
        id="ai-copilot"
        className="border-t border-white/[0.08] py-20 md:py-28 px-6 max-w-5xl mx-auto grid md:grid-cols-12 gap-10 md:gap-16 items-center"
      >
        <Reveal className="md:col-span-5 order-2 md:order-1">
          <AIChatPhoneDemo />
        </Reveal>

        <Reveal
          delay={0.08}
          className="md:col-span-7 order-1 md:order-2 space-y-4"
        >
          <p className="gs-mono text-[11px] uppercase tracking-[0.22em] text-indigo-400">
            AI Copilot
          </p>
          <h2 className="gs-syne text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Ask your storage.
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 max-w-sm leading-relaxed">
            Instant cleanup plans grounded in your live quota—zero email bodies
            sent.
          </p>
        </Reveal>
      </section>

      {/* ── SECTION 3: HOW IT WORKS ── */}
      <section
        id="how-it-works"
        className="border-t border-white/[0.08] py-20 md:py-28 px-6 max-w-5xl mx-auto"
      >
        <Reveal className="mb-10 space-y-2">
          <p className="gs-mono text-[11px] uppercase tracking-[0.22em] text-indigo-400">
            How it works
          </p>
          <h2 className="gs-syne text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Clutter, made clear.
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-12 gap-10 items-start">
          <Reveal className="md:col-span-7">
            <InteractiveBreakdownCard />
          </Reveal>

          <Reveal delay={0.08} className="md:col-span-5">
            <ol className="space-y-5">
              {[
                { num: "1", title: "Server-side scan", desc: "HTTP-only OAuth." },
                { num: "2", title: "MD5 & senders", desc: "Catches renamed dupes." },
                { num: "3", title: "Redis cache", desc: "Per-user SHA-256 keys." },
                { num: "4", title: "30-day Trash", desc: "Real Gmail /untrash Undo." },
              ].map((step) => (
                <li key={step.num} className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full border border-indigo-400/35 bg-indigo-500/15 text-indigo-300 gs-mono text-xs flex items-center justify-center flex-shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ── SECTION 4: WEB APP PREVIEW ── */}
      <section
        id="web-app"
        className="border-t border-white/[0.08] py-20 md:py-28 px-6 max-w-5xl mx-auto"
      >
        <Reveal className="mb-10 space-y-2">
          <p className="gs-mono text-[11px] uppercase tracking-[0.22em] text-indigo-400">
            Web App
          </p>
          <h2 className="gs-syne text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Files, senders, emails. One view.
          </h2>
        </Reveal>

        <Reveal delay={0.06}>
          <DesktopAppShowcase />
        </Reveal>
      </section>

      {/* ── SECTION 5: ARCHITECTURE & SECURITY ── */}
      <section
        id="security"
        className="border-t border-white/[0.08] py-20 md:py-28 px-6 max-w-5xl mx-auto space-y-8"
      >
        <Reveal className="space-y-2">
          <p className="gs-mono text-[11px] uppercase tracking-[0.22em] text-indigo-400">
            Architecture
          </p>
          <h2 className="gs-syne text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Built to clean safely.
          </h2>
        </Reveal>

        <Reveal delay={0.06}>
          <ArchitectureDiagram />
        </Reveal>
      </section>

      {/* ── SECTION 6: BEFORE / AFTER + FINAL CTA ── */}
      <section className="border-t border-white/[0.08] py-20 md:py-24 px-6">
        <div className="max-w-5xl mx-auto space-y-14">
          <Reveal>
            <BeforeAfterStrip />
          </Reveal>

          <Reveal className="max-w-lg mx-auto text-center space-y-5">
            <h2 className="gs-syne text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Stop paying for clutter.
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard?demo=true"
                className="px-6 py-3 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition"
              >
                Open interactive demo
              </Link>
              <Link
                href={session ? "/dashboard" : "/signin"}
                className="px-6 py-3 rounded-full border border-white/20 text-white text-sm font-medium hover:border-indigo-400/50 hover:bg-indigo-500/10 transition"
              >
                {session ? "Go to dashboard" : "Connect Google"}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER WITH ARCHITECTURAL BRAND ART ── */}
      <footer className="relative border-t border-white/[0.08] pt-10 pb-6 px-6 bg-[#060608] overflow-hidden">
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[820px] h-[240px]"
          style={{
            background:
              "radial-gradient(ellipse at bottom, rgba(99, 102, 241, 0.16) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <GhostLogo size={22} />
              <span className="gs-syne text-xs font-bold text-white">
                GhostSpace
              </span>
            </div>

            <div className="flex items-center gap-6 text-xs text-zinc-400">
              <Link
                href="/dashboard?demo=true"
                className="hover:text-white transition"
              >
                Demo
              </Link>
              <Link href="/privacy" className="hover:text-white transition">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white transition">
                Terms
              </Link>
              <span className="text-zinc-600">© 2026</span>
            </div>
          </div>

          <div className="relative pt-8 pb-2 select-none">
            <svg
              viewBox="0 0 1000 135"
              className="w-full h-auto block"
              role="img"
              aria-label="GhostSpace"
            >
              <defs>
                <linearGradient id="gs-line" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(99,102,241,0)" />
                  <stop offset="50%" stopColor="rgba(129,140,248,0.5)" />
                  <stop offset="100%" stopColor="rgba(99,102,241,0)" />
                </linearGradient>
                <linearGradient
                  id="gs-wordmark-fill"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                  <stop offset="55%" stopColor="rgba(129,140,248,0.2)" />
                  <stop offset="100%" stopColor="rgba(8,8,10,0.03)" />
                </linearGradient>
                <linearGradient
                  id="gs-wordmark-stroke"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
                  <stop offset="50%" stopColor="rgba(165,180,252,0.32)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
                </linearGradient>
              </defs>

              <line
                x1="0"
                y1="72"
                x2="1000"
                y2="72"
                stroke="url(#gs-line)"
                strokeWidth="1"
              />
              <ellipse
                cx="500"
                cy="132"
                rx="430"
                ry="105"
                fill="none"
                stroke="url(#gs-line)"
                strokeWidth="1"
                strokeDasharray="4 8"
              />
              <circle
                cx="500"
                cy="27"
                r="2.5"
                fill="rgba(165,180,252,0.7)"
              />

              <text
                x="500"
                y="112"
                textAnchor="middle"
                fill="url(#gs-wordmark-fill)"
                stroke="url(#gs-wordmark-stroke)"
                strokeWidth="1"
                fontSize="82"
                fontWeight="800"
                letterSpacing="-1.5"
                style={{ fontFamily: "var(--font-syne), system-ui, sans-serif" }}
              >
                GHOSTSPACE
              </text>
            </svg>
          </div>
        </div>
      </footer>
    </main>
  );
}
