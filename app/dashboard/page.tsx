"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useEmailData } from "@/hooks/useEmailData";
import { useDriveData } from "@/hooks/useDriveData";
import { useStorageQuota } from "@/hooks/useStorageQuota";
import { formatSize, getFileIcon, getCleanupReason } from "@/lib/formatters";

import StorageOverview from "@/components/dashboard/StorageOverview";
import RecoveryPanel from "@/components/dashboard/RecoveryPanel";
import GhostSkeleton from "@/components/dashboard/GhostSkeleton";
import StatsGrid from "@/components/dashboard/StatsGrid";
import StorageBreakdown from "@/components/dashboard/StorageBreakdown";
import LargestFilesPanel from "@/components/dashboard/LargestFilePanel";
import CleanupCandidates from "@/components/dashboard/CleanupCandidates";
import DuplicateStorage from "@/components/dashboard/DuplicateStorage";
import EmailCleanerPanel from "@/components/dashboard/EmailCleanerPanel";
import VideosPanel from "@/components/dashboard/VideosPanel";
import TopStorageConsumers from "@/components/dashboard/TopStorageConsumers";
import DriveUsagePanel from "@/components/dashboard/DriveUsagePanel";
import SenderAnalysis, {
  extractSenderRows,
} from "@/components/dashboard/SenderAnalysis";
import StorageGoalTracker from "@/components/dashboard/StorageGoalTracker";
import DriveBulkDelete from "@/components/dashboard/DriveBulkDelete";
import PhotosCleanupGuide from "@/components/dashboard/PhotosCleanupGuide";
import AIStorageAdvisor from "@/components/dashboard/AIStorageAdvisor";

function Toast({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 gs-mono text-[11px] px-5 py-3 rounded-md border border-white/15 bg-black text-white shadow-2xl whitespace-nowrap"
    >
      {message}
    </motion.div>
  );
}

function Scanlines() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.018]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.1) 3px, rgba(255,255,255,0.1) 4px)",
      }}
    />
  );
}

function GridBg() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="dbgrid"
            width="70"
            height="70"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 70 0 L 0 0 0 70"
              fill="none"
              stroke="rgba(255,255,255,0.022)"
              strokeWidth="1"
              strokeDasharray="3 8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dbgrid)" />
      </svg>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015]">
      <GhostSkeleton className="h-3 w-32 mb-6" />
      <div className="flex items-end gap-3 h-[220px]">
        {[...Array(7)].map((_, i) => (
          <GhostSkeleton
            key={i}
            className="flex-1 rounded-t-md"
            style={{ height: `${60 + i * 15}px` }}
          />
        ))}
      </div>
    </div>
  );
}

function DashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "true";

  const hasFetched = useRef(false);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [freedBytes, setFreedBytes] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const email = useEmailData(isDemo);
  const drive = useDriveData(isDemo);
  const storage = useStorageQuota(isDemo);

  const fetchAll = async (forceRefresh = false) => {
    setRefreshing(true);
    if (isDemo) {
      setFreedBytes(0);
    }
    await Promise.all([
      email.fetchAll(forceRefresh),
      drive.fetchDriveData(forceRefresh),
      storage.fetchQuota(forceRefresh),
    ]);
    setRefreshing(false);
    if (isDemo && forceRefresh) {
      showToast("Demo sandbox reset to initial scan");
    }
  };

  useEffect(() => {
    if (isDemo) return;
    if (status === "unauthenticated") {
      router.replace("/signin");
    }
  }, [isDemo, status, router]);

  useEffect(() => {
    hasFetched.current = false;
  }, [isDemo]);

  useEffect(() => {
    if (hasFetched.current) return;
    if (!isDemo) {
      if (status !== "authenticated") return;
      if (session?.error === "RefreshAccessTokenError") return;
    }
    hasFetched.current = true;
    fetchAll(false);
  }, [isDemo, status, session?.error]);

  const topSenders = useMemo(
    () =>
      extractSenderRows(
        email.heavyEmails,
        email.promotionsEmails,
        email.spamEmails
      ).map((row) => ({
        domain: row.domain,
        count: row.count,
        totalSize: row.totalSize,
      })),
    [email.heavyEmails, email.promotionsEmails, email.spamEmails]
  );

  const duplicateWasteBytes = useMemo(
    () =>
      drive.duplicateFiles.reduce(
        (sum, group) => sum + Number(group.wastedSpace || 0),
        0
      ),
    [drive.duplicateFiles]
  );

  const pieData = [
    { name: "Inbox", value: email.stats.inbox },
    { name: "Promotions", value: email.stats.promotions },
    { name: "Social", value: email.stats.social },
    { name: "Spam", value: email.stats.spam },
  ];

  const COLORS = [
    "#ffffff",
    "rgba(255,255,255,0.72)",
    "rgba(255,255,255,0.45)",
    "rgba(255,255,255,0.2)",
  ];

  const recoveryInsights = [
    {
      title: "Large Attachments",
      size: email.totalSize,
      description: "Emails with heavy attachments",
    },
    {
      title: "Drive Files",
      size: drive.driveSize,
      description: "Owned Google Drive files",
    },
    {
      title: "Spam Cleanup",
      size: email.spamSize,
      description: "Sampled spam storage",
    },
    {
      title: "Promotions",
      size: email.promotionsSize,
      description: "Sampled promotional emails",
    },
  ].sort((a, b) => b.size - a.size);

  const usefulLabels = email.labels.filter((l) =>
    [
      "INBOX",
      "SENT",
      "TRASH",
      "SPAM",
      "DRAFT",
      "CATEGORY_PROMOTIONS",
      "CATEGORY_SOCIAL",
      "CATEGORY_UPDATES",
    ].includes(l.id)
  );

  const loadingCharts = email.loadingLarge || drive.loading;
  const sessionExpired = !isDemo && session?.error === "RefreshAccessTokenError";

  if (!isDemo && (status === "loading" || status === "unauthenticated")) {
    return (
      <main
        className="min-h-screen text-white flex items-center justify-center"
        style={{ backgroundColor: "#080808" }}
      >
        <p className="gs-mono text-xs text-zinc-500 tracking-[0.25em] uppercase">
          {status === "loading"
            ? "Verifying session..."
            : "Redirecting to sign in..."}
        </p>
      </main>
    );
  }

  return (
    <main
      className="relative min-h-screen text-white"
      style={{ backgroundColor: "#080808" }}
    >
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap");
        .gs-syne {
          font-family: "Syne", sans-serif;
        }
        .gs-mono {
          font-family: "DM Mono", monospace;
        }
        ::-webkit-scrollbar {
          width: 3px;
        }
        ::-webkit-scrollbar-track {
          background: #111;
        }
        ::-webkit-scrollbar-thumb {
          background: #2a2a2a;
          border-radius: 2px;
        }
      `}</style>

      <Scanlines />
      <GridBg />
      <AnimatePresence>{toast && <Toast message={toast} />}</AnimatePresence>

      <div
        className="sticky top-0 z-30 border-b border-white/10 h-12 flex items-center px-6 lg:px-8"
        style={{
          backdropFilter: "blur(20px)",
          backgroundColor: "rgba(8,8,10,0.92)",
        }}
      >
        <button
          onClick={() => router.push("/")}
          className="gs-mono text-xs text-zinc-300 hover:text-white transition"
        >
          ← GhostSpace
        </button>
        <div className="flex-1" />
        <span className="gs-mono text-[11px] text-zinc-300 tracking-[0.25em] uppercase">
          Dashboard
        </span>
        <div className="flex-1 text-right">
          {isDemo ? (
            <span className="gs-mono text-[10px] px-2.5 py-0.5 rounded border border-white/25 bg-white/10 text-white">
              ● DEMO SANDBOX
            </span>
          ) : (
            drive.cacheSource && (
              <span className="gs-mono text-[11px] text-zinc-300">
                {drive.cacheSource === "redis" ? "⚡ cached" : "● live"}
              </span>
            )
          )}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-10">
        {isDemo && (
          <div className="mb-8 border border-white/15 bg-white/[0.04] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="gs-mono text-[11px] text-white uppercase tracking-[0.2em]">
                Interactive Demo Mode · Simulated Google Account
              </p>
              <p className="gs-mono text-[11px] text-zinc-300 mt-1">
                Every action works live — try bulk-trashing Drive files, nuking
                promos, clicking Undo, inspecting an email, or asking GhostSpace
                AI.
              </p>
            </div>
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                onClick={() => fetchAll(true)}
                className="gs-mono text-[11px] px-3.5 py-2 border border-white/15 text-zinc-300 rounded-md hover:border-white/30 hover:text-white transition"
              >
                ↺ Reset Demo
              </button>
              <Link
                href="/signin"
                className="gs-mono text-[11px] px-4 py-2 bg-white text-black rounded-md font-medium hover:bg-zinc-200 transition"
              >
                Connect Real Account →
              </Link>
            </div>
          </div>
        )}

        {sessionExpired && (
          <div className="mb-8 border border-amber-500/30 bg-amber-500/10 rounded-xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="gs-mono text-xs text-amber-400 font-medium">
                Google session expired
              </p>
              <p className="gs-mono text-[11px] text-zinc-400 mt-1">
                Reconnect your Google account to refresh Gmail and Drive data.
              </p>
            </div>
            <button
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="gs-mono text-[11px] px-4 py-2 bg-white text-black rounded-md font-medium hover:bg-zinc-200 transition flex-shrink-0"
            >
              Reconnect Google
            </button>
          </div>
        )}

        {(email.error || drive.error || storage.error) && !sessionExpired && (
          <div className="mb-8 border border-red-500/25 bg-red-500/5 rounded-xl p-4 flex items-center justify-between gap-4">
            <p className="gs-mono text-[11px] text-red-400">
              {drive.error || email.error || storage.error}
            </p>
            <button
              onClick={() => fetchAll(true)}
              className="gs-mono text-[10px] px-3 py-1.5 border border-red-500/30 text-red-300 rounded-md hover:bg-red-500/10 transition"
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex items-end justify-between mb-10 gap-4 flex-wrap">
          <div>
            <p className="gs-mono text-[11px] text-zinc-400 tracking-[0.25em] uppercase mb-3">
              Storage report
            </p>
            <h1 className="gs-syne text-4xl md:text-5xl font-bold tracking-tight text-white">
              Free up <span>{formatSize(email.totalSize + duplicateWasteBytes)}</span>
            </h1>
            <p className="gs-mono text-xs text-zinc-300 mt-2">
              From {email.heavyEmails.length} heavy emails &amp;{" "}
              {drive.duplicateFiles.length} duplicate Drive groups
            </p>
          </div>
          <button
            onClick={() => fetchAll(true)}
            disabled={refreshing}
            className="gs-mono text-xs px-4 py-2 border border-white/20 rounded-md text-zinc-200 hover:border-white/40 hover:text-white transition disabled:opacity-40"
          >
            {refreshing ? "Scanning..." : "↻ Refresh Scan"}
          </button>
        </div>

        <StorageGoalTracker
          totalUsed={storage.derived.totalUsed}
          totalLimit={storage.derived.totalLimit}
          targetPercent={60}
          freedBytes={freedBytes}
          formatSize={formatSize}
          heavyEmails={email.heavyEmails}
          promotionsEmails={email.promotionsEmails}
          spamEmails={email.spamEmails}
          isDemo={isDemo}
          onNukeComplete={(freedNow, ids) => {
            setFreedBytes((prev) => prev + freedNow);
            email.removeEmailsByIds(ids);
            showToast(
              `Moved ${ids.length} emails to trash · freed ${formatSize(freedNow)}`
            );
          }}
        />

        <StorageOverview
          loadingOverview={storage.loading}
          usedPercentage={storage.derived.usedPercentage}
          totalUsed={storage.derived.totalUsed}
          totalRemaining={storage.derived.totalRemaining}
          formatSize={formatSize}
        />

        <RecoveryPanel
          sortedRecovery={recoveryInsights}
          formatSize={formatSize}
        />

        <PhotosCleanupGuide
          estimatedPhotosUsage={storage.derived.estimatedPhotosUsage}
          totalLimit={storage.derived.totalLimit}
          formatSize={formatSize}
        />

        <VideosPanel photoAnalytics={storage.derived.estimatedPhotoAnalytics} />

        <StatsGrid
          loadingOverview={storage.loading}
          heavyEmails={email.heavyEmails}
          stats={email.stats}
          totalSize={email.totalSize}
          formatSize={formatSize}
        />

        <div className="grid md:grid-cols-2 gap-3 mb-8">
          {loadingCharts ? (
            <>
              <ChartSkeleton />
              <ChartSkeleton />
            </>
          ) : (
            <>
              <StorageBreakdown
                loadingCharts={loadingCharts}
                pieData={pieData}
                COLORS={COLORS}
                usedPercentage={storage.derived.usedPercentage}
              />

              <AIStorageAdvisor
                usedPercentage={Math.max(
                  0,
                  storage.derived.totalLimit > 0
                    ? Math.round(
                        ((storage.derived.totalUsed - freedBytes) /
                          storage.derived.totalLimit) *
                          100
                      )
                    : storage.derived.usedPercentage
                )}
                totalUsed={Math.max(0, storage.derived.totalUsed - freedBytes)}
                totalLimit={storage.derived.totalLimit}
                driveSize={drive.driveSize}
                heavyEmailSize={email.totalSize}
                promotionsSize={email.promotionsSize}
                spamSize={email.spamSize}
                duplicateSize={duplicateWasteBytes}
                topSenders={topSenders}
                largestFiles={drive.largestDriveFiles}
                formatSize={formatSize}
                isDemo={isDemo}
              />
            </>
          )}
        </div>

        <TopStorageConsumers
          sortedEmails={email.sortedEmails}
          formatSize={formatSize}
        />

        <SenderAnalysis
          heavyEmails={email.heavyEmails}
          promotionsEmails={email.promotionsEmails}
          spamEmails={email.spamEmails}
          formatSize={formatSize}
          onDeleteEmails={async (ids) => {
            const { freed } = await email.trashEmailsByIds(ids, showToast, {
              skipConfirm: true,
              source: "mixed",
            });
            if (freed > 0) {
              setFreedBytes((prev) => prev + freed);
            }
          }}
        />

        <DriveUsagePanel
          driveSize={drive.driveSize}
          driveFiles={drive.driveFiles}
          formatSize={formatSize}
        />

        <LargestFilesPanel
          largestDriveFiles={drive.largestDriveFiles}
          formatSize={formatSize}
          getFileIcon={getFileIcon}
        />

        <DriveBulkDelete
          largestDriveFiles={drive.largestDriveFiles}
          cleanupCandidates={drive.cleanupCandidates}
          formatSize={formatSize}
          getFileIcon={getFileIcon}
          deleteFiles={drive.deleteFiles}
          onDeleted={(freed) => {
            setFreedBytes((prev) => prev + freed);
            showToast(`Freed ${formatSize(freed)} from Drive`);
          }}
        />

        <CleanupCandidates
          cleanupCandidates={drive.cleanupCandidates}
          formatSize={formatSize}
          getCleanupReason={getCleanupReason}
        />

        {/* Cleanup Categories */}
        <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
                Storage Categories
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">
                Cleanup Opportunities
              </h2>
            </div>
          </div>
          <p className="text-zinc-500 text-sm mb-4">Organized by file type</p>
          <div className="grid md:grid-cols-2 gap-4 mb-5">
            {drive.cleanupCategories.map((category, i) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="border border-white/[0.05] bg-white/[0.015] rounded-2xl p-6 hover:bg-white/[0.03] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{category.icon}</span>
                    <div>
                      <h3 className="text-lg font-medium">{category.title}</h3>
                      <p className="text-zinc-500 text-sm mt-1">
                        {category.files.length} files detected
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold">
                      {formatSize(category.totalSize)}
                    </p>
                    <p className="text-zinc-400 text-xs mt-1">Recoverable</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <DuplicateStorage
          duplicateFiles={drive.duplicateFiles}
          formatSize={formatSize}
        />

        {/* Mailbox Categories */}
        <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">
          <p className="gs-mono text-[10px] text-zinc-400 tracking-[0.2em] uppercase mb-5">
            Mailbox Categories
          </p>
          <div className="grid md:grid-cols-4 gap-3">
            {usefulLabels.map((label) => (
              <div
                key={label.id}
                className="border border-white/[0.06] rounded-lg p-4 text-center bg-white/[0.01] hover:bg-white/[0.03] transition"
              >
                <p className="gs-mono text-[9px] text-zinc-400 tracking-[0.15em] uppercase mb-1">
                  Category
                </p>
                <p className="gs-syne text-sm font-bold text-white/70">
                  {label.name.replace("CATEGORY_", "")}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Insights */}
        <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">
          <p className="gs-mono text-[10px] text-zinc-400 tracking-[0.2em] uppercase mb-5">
            Smart Insights
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: "⚠",
                text: "Old emails with large attachments detected",
                note: "Priority cleanup target",
              },
              {
                icon: "◈",
                text: "Promotions may be consuming unnecessary space",
                note: "Bulk-delete safe",
              },
              {
                icon: "↑",
                text: "Cleaning attachments can free significant storage",
                note: "Highest ROI action",
              },
            ].map((insight, i) => (
              <div
                key={i}
                className="p-4 rounded-lg border border-white/[0.05] bg-white/[0.01]"
              >
                <span className="text-white/25 text-sm">{insight.icon}</span>
                <p className="gs-mono text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  {insight.text}
                </p>
                <p className="gs-mono text-[10px] text-zinc-400 mt-1">
                  {insight.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        <EmailCleanerPanel
          activeTab={email.activeTab}
          setActiveTab={email.setActiveTab}
          selectedEmails={email.selectedEmails}
          setSelectedEmails={email.setSelectedEmails}
          deleteHistory={email.deleteHistory}
          currentEmails={email.currentEmails}
          paginatedEmails={email.paginatedEmails}
          page={email.page}
          setPage={email.setPage}
          PAGE_SIZE={email.PAGE_SIZE}
          openingId={openingId}
          setOpeningId={setOpeningId}
          loadingLarge={email.loadingLarge}
          loadingPromotions={email.loadingPromotions}
          loadingSpam={email.loadingSpam}
          formatSize={formatSize}
          toggleSelect={email.toggleSelect}
          handleDelete={async () => {
            const { freed } = await email.handleDelete(showToast);
            if (freed > 0) {
              setFreedBytes((prev) => prev + freed);
            }
          }}
          handleUndo={() => email.handleUndo(showToast)}
          emailCache={email.emailCache}
          session={session}
          router={router}
          isDemo={isDemo}
        />
      </div>

      <footer className="border-t border-white/10 mt-10 py-5 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-2">
          <span className="gs-mono text-xs text-zinc-400">
            GhostSpace · 2026
          </span>
          <span className="gs-mono text-xs text-zinc-400">
            {isDemo
              ? "Interactive Demo Sandbox · Simulated Data"
              : "Server-side OAuth · Reversible 30-day Trash"}
          </span>
        </div>
      </footer>
    </main>
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-screen text-white flex items-center justify-center"
          style={{ backgroundColor: "#080808" }}
        >
          <p className="gs-mono text-xs text-zinc-500 tracking-[0.25em] uppercase">
            Loading GhostSpace...
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
