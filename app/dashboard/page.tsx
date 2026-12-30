"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useEmailData } from "@/hooks/useEmailData";
import { useDriveData } from "@/hooks/useDriveData";
import { useStorageQuota } from "@/hooks/useStorageQuota";
import { formatSize, getFileIcon } from "@/lib/formatters";
import GhostLogo from "@/components/GhostLogo";
import type { AICleanupItem, SessionActionLog } from "@/lib/types";

import GhostSkeleton from "@/components/dashboard/GhostSkeleton";
import StorageGoalTracker from "@/components/dashboard/StorageGoalTracker";
import AIStorageAdvisor from "@/components/dashboard/AIStorageAdvisor";
import DuplicateStorage from "@/components/dashboard/DuplicateStorage";
import DriveBulkDelete from "@/components/dashboard/DriveBulkDelete";
import SenderAnalysis from "@/components/dashboard/SenderAnalysis";
import EmailCleanerPanel from "@/components/dashboard/EmailCleanerPanel";
import PhotosCleanupGuide from "@/components/dashboard/PhotosCleanupGuide";

type WorkspaceTab = "overview" | "drive" | "gmail" | "photos";

function Toast({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 gs-mono text-xs px-5 py-3 rounded-full border border-indigo-400/35 bg-[#10101a] text-white shadow-2xl whitespace-nowrap"
    >
      {message}
    </motion.div>
  );
}

function DashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "true";

  const hasFetched = useRef(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [freedBytes, setFreedBytes] = useState(0);
  const [sessionLogs, setSessionLogs] = useState<SessionActionLog[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const appendLog = (entry: Omit<SessionActionLog, "id" | "timestamp">) => {
    setSessionLogs((prev) => [
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev.slice(0, 9),
    ]);
  };

  const email = useEmailData(isDemo);
  const drive = useDriveData(isDemo);
  const storage = useStorageQuota(isDemo);

  const fetchAll = async (forceRefresh = false) => {
    setRefreshing(true);
    if (isDemo) {
      setFreedBytes(0);
      setSessionLogs([]);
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

  const duplicateWasteBytes = useMemo(
    () =>
      drive.duplicateFiles.reduce(
        (sum, group) => sum + Number(group.wastedSpace || 0),
        0
      ),
    [drive.duplicateFiles]
  );

  const currentUsed = Math.max(0, storage.derived.totalUsed - freedBytes);
  const totalLimit = storage.derived.totalLimit;
  const currentPct =
    totalLimit > 0 ? Math.min(100, Math.round((currentUsed / totalLimit) * 100)) : 0;

  const totalRecoverable =
    duplicateWasteBytes +
    email.totalSize +
    email.promotionsSize +
    email.spamSize;

  // Real byte-based service distribution (replaces misleading email-count pie chart)
  const gmailSampledBytes =
    email.totalSize + email.promotionsSize + email.spamSize;
  const driveBytes = Math.max(0, drive.driveSize);
  const photosBytes = Math.max(
    0,
    currentUsed - driveBytes - gmailSampledBytes
  );
  const serviceTotal = Math.max(1, driveBytes + photosBytes + gmailSampledBytes);
  const driveSharePct = Math.round((driveBytes / serviceTotal) * 100);
  const photosSharePct = Math.round((photosBytes / serviceTotal) * 100);
  const gmailSharePct = Math.max(0, 100 - driveSharePct - photosSharePct);

  const handleExecuteAiPlan = async (
    items: AICleanupItem[],
    planTitle: string
  ): Promise<{ freed: number; count: number }> => {
    const driveIds = items
      .filter((i) => i.kind === "drive")
      .map((i) => i.id);
    const gmailIds = items
      .filter((i) => i.kind === "gmail")
      .map((i) => i.id);

    const [driveRes, gmailRes] = await Promise.all([
      driveIds.length > 0
        ? drive.deleteFiles(driveIds)
        : Promise.resolve({ freed: 0, deleted: [] as string[] }),
      gmailIds.length > 0
        ? email.trashEmailsByIds(gmailIds, () => {}, {
            skipConfirm: true,
            source: "mixed",
          })
        : Promise.resolve({ freed: 0, trashedIds: [] as string[] }),
    ]);

    const totalFreed = driveRes.freed + gmailRes.freed;
    const totalCount = driveRes.deleted.length + gmailRes.trashedIds.length;

    if (totalFreed > 0) {
      setFreedBytes((prev) => prev + totalFreed);
    }

    if (totalCount > 0) {
      appendLog({
        label: `AI Plan: ${planTitle}`,
        freedBytes: totalFreed,
        driveIds: driveRes.deleted,
        gmailIds: gmailRes.trashedIds,
      });
      showToast(
        `AI Plan executed · ${totalCount} items trashed (${formatSize(totalFreed)})`
      );
    }

    return { freed: totalFreed, count: totalCount };
  };

  const sessionExpired = !isDemo && session?.error === "RefreshAccessTokenError";

  if (!isDemo && (status === "loading" || status === "unauthenticated")) {
    return (
      <main className="min-h-screen bg-[#08080a] text-white flex items-center justify-center">
        <p className="gs-mono text-xs text-zinc-400 tracking-[0.25em] uppercase">
          {status === "loading"
            ? "Verifying session..."
            : "Redirecting to sign in..."}
        </p>
      </main>
    );
  }

  const tabs: Array<{ id: WorkspaceTab; label: string; count?: number }> = [
    { id: "overview", label: "Overview" },
    {
      id: "drive",
      label: "Drive & Dupes",
      count: drive.duplicateFiles.length || undefined,
    },
    {
      id: "gmail",
      label: "Gmail & Senders",
      count: email.heavyEmails.length || undefined,
    },
    { id: "photos", label: "Photos Guide" },
  ];

  return (
    <main className="relative min-h-screen bg-[#08080a] text-zinc-100">
      {/* Subtle top ambient indigo glow */}
      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[340px] z-0"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(99, 102, 241, 0.11) 0%, transparent 70%)",
        }}
      />

      <AnimatePresence>{toast && <Toast message={toast} />}</AnimatePresence>

      {/* ── TOP APP HEADER ── */}
      <header
        className="sticky top-0 z-30 border-b border-white/[0.08]"
        style={{
          backdropFilter: "blur(20px)",
          backgroundColor: "rgba(8, 8, 10, 0.9)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white hover:opacity-90 transition flex-shrink-0"
          >
            <GhostLogo size={26} />
            <span className="gs-syne text-sm font-bold tracking-tight">
              GhostSpace
            </span>
          </Link>

          {/* Desktop 4-Tab Workspace Switcher */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#111117] border border-white/10">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative text-xs px-4 py-1.5 rounded-full font-medium transition flex items-center gap-1.5 ${
                    isActive ? "text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dash-workspace-tab"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-indigo-500"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`relative z-10 gs-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            {isDemo ? (
              <span className="gs-mono text-[10px] px-2.5 py-1 rounded-full border border-indigo-400/35 bg-indigo-500/15 text-indigo-200 hidden sm:inline">
                ● DEMO
              </span>
            ) : (
              drive.cacheSource && (
                <span className="gs-mono text-[10px] text-zinc-400 hidden sm:inline">
                  {drive.cacheSource === "redis" ? "⚡ cached" : "● live"}
                </span>
              )
            )}

            <button
              onClick={() => fetchAll(true)}
              disabled={refreshing}
              className="gs-mono text-[11px] px-3.5 py-1.5 border border-white/15 bg-white/[0.03] rounded-full text-zinc-200 hover:border-indigo-400/50 hover:text-white transition disabled:opacity-40"
            >
              {refreshing ? "Scanning…" : isDemo ? "↺ Reset" : "↻ Refresh"}
            </button>
          </div>
        </div>

        {/* Mobile 4-Tab Bar */}
        <div className="md:hidden px-4 pb-3">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#111117] border border-white/10">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-[11px] py-2 px-1 rounded-xl font-medium truncate transition ${
                    isActive
                      ? "bg-indigo-500 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Demo Mode Compact Strip */}
        {isDemo && (
          <div className="rounded-2xl border border-indigo-400/25 bg-indigo-500/[0.07] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="gs-mono text-xs text-indigo-100">
              <span className="text-indigo-300 font-semibold">Demo Sandbox</span>{" "}
              · All cleanup, undo, and AI actions run live on simulated data.
            </p>
            <Link
              href="/signin"
              className="gs-mono text-[11px] px-4 py-1.5 bg-white text-black rounded-full font-semibold hover:bg-zinc-200 transition flex-shrink-0"
            >
              Connect Real Account →
            </Link>
          </div>
        )}

        {/* Session Expired Alert */}
        {sessionExpired && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="gs-mono text-xs text-amber-300 font-medium">
                Google session expired
              </p>
              <p className="gs-mono text-[11px] text-zinc-300 mt-1">
                Reconnect your Google account to continue scanning Drive and
                Gmail.
              </p>
            </div>
            <button
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="gs-mono text-xs px-4 py-2 bg-white text-black rounded-full font-semibold hover:bg-zinc-200 transition"
            >
              Reconnect Google
            </button>
          </div>
        )}

        {/* API Error Banner */}
        {(email.error || drive.error || storage.error) && !sessionExpired && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex items-center justify-between gap-4">
            <p className="gs-mono text-xs text-red-300">
              {drive.error || email.error || storage.error}
            </p>
            <button
              onClick={() => fetchAll(true)}
              className="gs-mono text-[11px] px-3 py-1.5 border border-red-400/40 text-red-200 rounded-full hover:bg-red-500/20 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* ── PERSISTENT 4-KPI TOP STRIP ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {storage.loading ? (
            [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-5"
              >
                <GhostSkeleton className="h-3 w-20 mb-3" />
                <GhostSkeleton className="h-7 w-28" />
              </div>
            ))
          ) : (
            <>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-5">
                <div className="flex items-center justify-between">
                  <p className="gs-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    Quota Used
                  </p>
                  <span className="gs-mono text-xs text-indigo-300 font-semibold">
                    {currentPct}%
                  </span>
                </div>
                <p className="gs-syne text-2xl font-bold text-white mt-2">
                  {formatSize(currentUsed)}
                </p>
                <div className="h-1 rounded-full bg-white/10 mt-3 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                    animate={{ width: `${currentPct}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="gs-mono text-[10px] text-zinc-400 mt-1.5">
                  of {formatSize(totalLimit)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-5">
                <p className="gs-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  Recoverable
                </p>
                <p className="gs-syne text-2xl font-bold text-white mt-2">
                  {formatSize(totalRecoverable)}
                </p>
                <p className="gs-mono text-[10px] text-zinc-400 mt-2">
                  Dupes + Gmail waste
                </p>
              </div>

              <button
                onClick={() => setActiveTab("drive")}
                className="text-left rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-5 hover:border-indigo-400/40 transition"
              >
                <p className="gs-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  MD5 Dupes
                </p>
                <p className="gs-syne text-2xl font-bold text-white mt-2">
                  {formatSize(duplicateWasteBytes)}
                </p>
                <p className="gs-mono text-[10px] text-indigo-300 mt-2">
                  {drive.duplicateFiles.length} exact groups →
                </p>
              </button>

              <div
                className={`rounded-2xl border p-5 transition ${
                  freedBytes > 0
                    ? "border-indigo-400/40 bg-indigo-500/10"
                    : "border-white/[0.08] bg-[#0f0f14]"
                }`}
              >
                <p className="gs-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  Freed Session
                </p>
                <p className="gs-syne text-2xl font-bold text-white mt-2">
                  {freedBytes > 0 ? `+${formatSize(freedBytes)}` : "0 MB"}
                </p>
                <p className="gs-mono text-[10px] text-zinc-400 mt-2">
                  Reversible 30-day Trash
                </p>
              </div>
            </>
          )}
        </div>

        {/* ── TABBED WORKSPACE BODY ── */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Real Byte Distribution Bar (Drive vs Photos vs Gmail) */}
              <div className="rounded-3xl border border-white/[0.08] bg-[#0f0f14] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <p className="gs-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                    Storage Distribution by Service
                  </p>
                  <div className="flex flex-wrap items-center gap-4 gs-mono text-[11px] text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-400" />
                      Drive {formatSize(driveBytes)} ({driveSharePct}%)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-zinc-400" />
                      Photos est. {formatSize(photosBytes)} ({photosSharePct}%)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white/30" />
                      Gmail {formatSize(gmailSampledBytes)} ({gmailSharePct}%)
                    </span>
                  </div>
                </div>

                <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden flex gap-0.5">
                  <div
                    className="h-full bg-indigo-400 transition-all duration-500"
                    style={{ width: `${driveSharePct}%` }}
                  />
                  <div
                    className="h-full bg-zinc-400 transition-all duration-500"
                    style={{ width: `${photosSharePct}%` }}
                  />
                  <div
                    className="h-full bg-white/35 transition-all duration-500"
                    style={{ width: `${gmailSharePct}%` }}
                  />
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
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
                      appendLog({
                        label: `Bulk email sweep (${ids.length} emails)`,
                        freedBytes: freedNow,
                        driveIds: [],
                        gmailIds: ids,
                      });
                      showToast(
                        `Moved ${ids.length} emails to trash · freed ${formatSize(freedNow)}`
                      );
                    }}
                  />
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <AIStorageAdvisor
                    usedPercentage={currentPct}
                    totalUsed={currentUsed}
                    totalLimit={totalLimit}
                    driveFiles={drive.driveFiles}
                    duplicateFiles={drive.duplicateFiles}
                    heavyEmails={email.heavyEmails}
                    promotionsEmails={email.promotionsEmails}
                    spamEmails={email.spamEmails}
                    formatSize={formatSize}
                    isDemo={isDemo}
                    onExecutePlan={handleExecuteAiPlan}
                  />

                  {/* Session Activity Audit Log */}
                  {sessionLogs.length > 0 && (
                    <div className="rounded-3xl border border-white/[0.08] bg-[#0f0f14] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="gs-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                          Session Activity Log
                        </p>
                        {email.deleteHistory.length > 0 && (
                          <button
                            onClick={() => email.handleUndo(showToast)}
                            className="gs-mono text-[10px] text-indigo-300 hover:text-white transition"
                          >
                            ↩ Undo last email trash
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-white/[0.06]">
                        {sessionLogs.map((log) => (
                          <div
                            key={log.id}
                            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs text-white truncate">
                                {log.label}
                              </p>
                              <p className="gs-mono text-[10px] text-zinc-500 mt-0.5">
                                {log.timestamp} ·{" "}
                                {log.driveIds.length > 0
                                  ? `${log.driveIds.length} Drive`
                                  : ""}
                                {log.driveIds.length > 0 &&
                                log.gmailIds.length > 0
                                  ? " + "
                                  : ""}
                                {log.gmailIds.length > 0
                                  ? `${log.gmailIds.length} Gmail`
                                  : ""}
                              </p>
                            </div>
                            <span className="gs-mono text-xs text-indigo-300 font-medium flex-shrink-0">
                              +{formatSize(log.freedBytes)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "drive" && (
            <motion.div
              key="tab-drive"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <DuplicateStorage
                duplicateFiles={drive.duplicateFiles}
                formatSize={formatSize}
                onTrashDuplicates={async (ids, label) => {
                  const res = await drive.deleteFiles(ids);
                  if (res.freed > 0) {
                    setFreedBytes((prev) => prev + res.freed);
                    appendLog({
                      label,
                      freedBytes: res.freed,
                      driveIds: res.deleted,
                      gmailIds: [],
                    });
                    showToast(
                      `Trashed ${res.deleted.length} duplicate cop${res.deleted.length > 1 ? "ies" : "y"} · freed ${formatSize(res.freed)}`
                    );
                  }
                  return res;
                }}
              />

              <DriveBulkDelete
                largestDriveFiles={drive.largestDriveFiles}
                cleanupCandidates={drive.cleanupCandidates}
                formatSize={formatSize}
                getFileIcon={getFileIcon}
                deleteFiles={drive.deleteFiles}
                isDemo={isDemo}
                onDeleted={(freed) => {
                  setFreedBytes((prev) => prev + freed);
                  showToast(`Freed ${formatSize(freed)} from Drive`);
                }}
              />
            </motion.div>
          )}

          {activeTab === "gmail" && (
            <motion.div
              key="tab-gmail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <SenderAnalysis
                heavyEmails={email.heavyEmails}
                promotionsEmails={email.promotionsEmails}
                spamEmails={email.spamEmails}
                formatSize={formatSize}
                onDeleteEmails={async (ids) => {
                  const { freed } = await email.trashEmailsByIds(
                    ids,
                    showToast,
                    {
                      skipConfirm: true,
                      source: "mixed",
                    }
                  );
                  if (freed > 0) {
                    setFreedBytes((prev) => prev + freed);
                  }
                }}
              />

              <div className="border border-white/[0.08] rounded-3xl bg-[#0f0f14] overflow-hidden">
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
            </motion.div>
          )}

          {activeTab === "photos" && (
            <motion.div
              key="tab-photos"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PhotosCleanupGuide
                estimatedPhotosUsage={storage.derived.estimatedPhotosUsage}
                totalLimit={storage.derived.totalLimit}
                formatSize={formatSize}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="border-t border-white/[0.08] mt-12 py-6 px-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center flex-wrap gap-2">
          <span className="gs-mono text-xs text-zinc-500">
            GhostSpace · 2026
          </span>
          <span className="gs-mono text-xs text-zinc-500">
            {isDemo
              ? "Demo Sandbox · Simulated Data"
              : "Server-side OAuth · 30-day Trash"}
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
        <main className="min-h-screen bg-[#08080a] text-white flex items-center justify-center">
          <p className="gs-mono text-xs text-zinc-400 tracking-[0.25em] uppercase">
            Loading GhostSpace...
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
