"use client";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

import { useEmailData } from "@/hooks/useEmailData";
import { useDriveData } from "@/hooks/useDriveData";
import { useStorageQuota } from "@/hooks/useStorageQuota";
import { formatSize, getFileIcon, getCleanupReason } from "@/lib/formatters";

import StorageOverview from "@/components/dashboard/StorageOverview";
import RecoveryPanel from "@/components/dashboard/RecoveryPanel";
import GhostSkeleton from "@/components/dashboard/GhostSkeleton";
import PhotosPanel from "@/components/dashboard/PhotosPanel";
import StatsGrid from "@/components/dashboard/StatsGrid";
import StorageBreakdown from "@/components/dashboard/StorageBreakdown";
import LargestFilesPanel from "@/components/dashboard/LargestFilePanel";
import CleanupCandidates from "@/components/dashboard/CleanupCandidates";
import DuplicateStorage from "@/components/dashboard/DuplicateStorage";
import EmailCleanerPanel from "@/components/dashboard/EmailCleanerPanel";
import VideosPanel from "@/components/dashboard/VideosPanel";
import TopStorageConsumers from "@/components/dashboard/TopStorageConsumers";
import DriveUsagePanel from "@/components/dashboard/DriveUsagePanel";
import SenderAnalysis from "@/components/dashboard/SenderAnalysis";
import StorageGoalTracker from "@/components/dashboard/StorageGoalTracker";
import DriveBulkDelete from "@/components/dashboard/DriveBulkDelete";
import PhotosCleanupGuide from "@/components/dashboard/PhotosCleanupGuide";
import AIStorageAdvisor from "@/components/dashboard/AIStorageAdvisor";

function Toast({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 gs-mono text-[11px] px-5 py-3 rounded-md border border-white/15 bg-black text-white shadow-2xl whitespace-nowrap">
      {message}
    </motion.div>
  );
}

function Scanlines() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.018]"
      style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.1) 3px, rgba(255,255,255,0.1) 4px)" }} />
  );
}

function GridBg() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="dbgrid" width="70" height="70" patternUnits="userSpaceOnUse">
            <path d="M 70 0 L 0 0 0 70" fill="none" stroke="rgba(255,255,255,0.022)" strokeWidth="1" strokeDasharray="3 8" />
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
          <GhostSkeleton key={i} className="flex-1 rounded-t-md" style={{ height: `${60 + i * 15}px` }} />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const hasFetched = useRef(false);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [stats, setStats] = useState({ inbox: 0, promotions: 0, social: 0, spam: 0 });
  const [labels, setLabels] = useState<any[]>([]);
  const [freedBytes, setFreedBytes] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const token = session?.accessToken as string | undefined;

  const email = useEmailData(token);
  const drive = useDriveData(token);
  const storage = useStorageQuota(token);

  const fetchAll = async () => {
    setRefreshing(true);
    await Promise.all([
      email.fetchAll(),
      drive.fetchDriveData(),
      storage.fetchQuota(),
    ]);
    setRefreshing(false);
  };

  useEffect(() => {
    if (!token || hasFetched.current) return;
    hasFetched.current = true;
    fetchAll();
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetch("https://gmail.googleapis.com/gmail/v1/users/me/labels", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => setLabels(d.labels || []));
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const queries = {
      inbox: "in:inbox -category:promotions -category:social",
      promotions: "category:promotions",
      social: "category:social",
      spam: "in:spam",
    } as const;

    Promise.all(
      (Object.entries(queries) as [keyof typeof queries, string][]).map(async ([key, q]) => {
        const res = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(q)}&maxResults=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const d = await res.json();
        return [key, d.resultSizeEstimate || 0] as const;
      })
    ).then((pairs) => setStats(Object.fromEntries(pairs) as typeof stats));
  }, [token]);

  const pieData = [
    { name: "Inbox", value: stats.inbox },
    { name: "Promotions", value: stats.promotions },
    { name: "Social", value: stats.social },
    { name: "Spam", value: stats.spam },
  ];

  const COLORS = ["#ffffff", "rgba(255,255,255,0.72)", "rgba(255,255,255,0.45)", "rgba(255,255,255,0.2)"];

  const recoveryInsights = [
    { title: "Large Attachments", size: email.totalSize, description: "Emails with heavy attachments" },
    { title: "Drive Files", size: drive.driveSize, description: "Large Google Drive files" },
    { title: "Spam Cleanup", size: email.spamSize, description: "Estimated spam storage" },
    { title: "Promotions", size: email.promotionsSize, description: "Estimated promotional emails" },
  ].sort((a, b) => b.size - a.size);

  const usefulLabels = labels.filter((l) =>
    ["INBOX", "SENT", "TRASH", "SPAM", "DRAFT", "Promotions", "Social", "Updates"].includes(l.id)
  );

  const loadingCharts = email.loadingLarge || drive.loading;

  

  return (
    <main className="relative min-h-screen text-white" style={{ backgroundColor: "#080808" }}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        .gs-syne { font-family: 'Syne', sans-serif; }
        .gs-mono { font-family: 'DM Mono', monospace; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
      `}</style>

      <Scanlines />
      <GridBg />
      <AnimatePresence>{toast && <Toast message={toast} />}</AnimatePresence>

      <div className="sticky top-0 z-30 border-b border-white/[0.06] h-12 flex items-center px-6 lg:px-8"
        style={{ backdropFilter: "blur(20px)", backgroundColor: "rgba(8,8,8,0.92)" }}>
        <button onClick={() => router.push("/")} className="gs-mono text-[11px] text-zinc-600 hover:text-white/70 transition">
          ← GhostSpace
        </button>
        <div className="flex-1" />
        <span className="gs-mono text-[10px] text-zinc-700 tracking-[0.25em] uppercase">Dashboard</span>
        <div className="flex-1" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-10">

        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.25em] uppercase mb-3">Storage report</p>
            <h1 className="gs-syne text-4xl md:text-5xl font-bold tracking-tight">
              Free up <span>{formatSize(email.totalSize)}</span>
            </h1>
            <p className="gs-mono text-[12px] text-zinc-600 mt-2">From {email.heavyEmails.length} large emails</p>
          </div>
          <button onClick={fetchAll} disabled={refreshing}
            className="gs-mono text-[11px] px-4 py-2 border border-white/10 rounded-md text-zinc-500 hover:border-white/20 hover:text-white/70 transition disabled:opacity-40">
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
          accessToken={token}
          onNukeComplete={(freed, ids) => {
            setFreedBytes(prev => prev + freed);
            // remove trashed emails from state
            const trashedSet = new Set(ids);
            // your existing setters from useEmailData are exposed, call them:
            email.setSelectedEmails([]);
          }}
        />


        <StorageOverview
          loadingOverview={storage.loading}
          usedPercentage={storage.derived.usedPercentage}
          totalUsed={storage.derived.totalUsed}
          totalRemaining={storage.derived.totalRemaining}
          formatSize={formatSize}
        />

        <RecoveryPanel sortedRecovery={recoveryInsights} formatSize={formatSize} />


        <PhotosCleanupGuide
          estimatedPhotosUsage={storage.derived.estimatedPhotosUsage}
          totalLimit={storage.derived.totalLimit}
          formatSize={formatSize}
        />
        
        <VideosPanel photoAnalytics={storage.derived.estimatedPhotoAnalytics} />

        <StatsGrid
          loadingOverview={storage.loading}
          heavyEmails={email.heavyEmails}
          stats={stats}
          totalSize={email.totalSize}
          formatSize={formatSize}
        />

        <div className="grid md:grid-cols-2 gap-3 mb-8">
          {loadingCharts ? (
            <><ChartSkeleton /><ChartSkeleton /></>
          ) : (
            <>
              <StorageBreakdown
              loadingCharts={loadingCharts}
              pieData={pieData}
              COLORS={COLORS}
              usedPercentage={storage.derived.usedPercentage}
            />

              <AIStorageAdvisor
                promotionsSize={email.promotionsSize}
                spamSize={email.spamSize}
                duplicateSize={
                  drive.duplicateFiles?.reduce(
                    (sum: number, file: any) => sum + file.size,
                    0
                  ) || 0
                }
                formatSize={formatSize}
              />
            </>
          )}
        </div>

        <TopStorageConsumers sortedEmails={email.sortedEmails} formatSize={formatSize} />

        <SenderAnalysis
            heavyEmails={email.heavyEmails}
            promotionsEmails={email.promotionsEmails}
            spamEmails={email.spamEmails}
            formatSize={formatSize}
            onDeleteEmails={async (ids, label) => {
              // reuse your existing delete logic from useEmailData
              // pre-select those IDs then call handleDelete
              email.setSelectedEmails(ids);
              await email.handleDelete(showToast);
            }}
          />
          
        <DriveUsagePanel driveSize={drive.driveSize} driveFiles={drive.driveFiles} formatSize={formatSize} />

        <LargestFilesPanel largestDriveFiles={drive.largestDriveFiles} formatSize={formatSize} getFileIcon={getFileIcon} />

        <DriveBulkDelete
            largestDriveFiles={drive.largestDriveFiles}
            cleanupCandidates={drive.cleanupCandidates}
            formatSize={formatSize}
            getFileIcon={getFileIcon}
            accessToken={token}
            deleteFiles={drive.deleteFiles}
            onDeleted={(freed, ids) => {
              setFreedBytes((prev: number) => prev + freed);
              showToast(`Freed ${formatSize(freed)} from Drive`);
            }}
          />
        <CleanupCandidates cleanupCandidates={drive.cleanupCandidates} formatSize={formatSize} getCleanupReason={getCleanupReason} />

        {/* Cleanup Categories */}
        <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600 mb-3">Storage Categories</p>
              <h2 className="text-3xl font-semibold tracking-tight">Cleanup Opportunities</h2>
            </div>
          </div>
          <p className="text-zinc-500 text-sm">Organized by file type</p>
          <div className="grid md:grid-cols-2 gap-4 mb-5">
            {drive.cleanupCategories.map((category: any, i: number) => (
              <motion.div key={category.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="border border-white/[0.05] bg-white/[0.015] rounded-2xl p-6 hover:bg-white/[0.03] transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{category.icon}</span>
                    <div>
                      <h3 className="text-lg font-medium">{category.title}</h3>
                      <p className="text-zinc-500 text-sm mt-1">{category.files.length} files detected</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold">{formatSize(category.totalSize)}</p>
                    <p className="text-zinc-600 text-xs mt-1">Recoverable</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <DuplicateStorage duplicateFiles={drive.duplicateFiles} formatSize={formatSize} />

        {/* Mailbox Categories */}
        <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">
          <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase mb-5">Mailbox Categories</p>
          <div className="grid md:grid-cols-4 gap-3">
            {usefulLabels.map((label) => (
              <div key={label.id} className="border border-white/[0.06] rounded-lg p-4 text-center bg-white/[0.01] hover:bg-white/[0.03] transition">
                <p className="gs-mono text-[9px] text-zinc-600 tracking-[0.15em] uppercase mb-1">Category</p>
                <p className="gs-syne text-sm font-bold text-white/70">{label.name.replace("CATEGORY_", "")}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Insights */}
        <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">
          <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase mb-5">Smart Insights</p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: "⚠", text: "Old emails with large attachments detected", note: "Priority cleanup target" },
              { icon: "◈", text: "Promotions may be consuming unnecessary space", note: "Bulk-delete safe" },
              { icon: "↑", text: "Cleaning attachments can free significant storage", note: "Highest ROI action" },
            ].map((insight, i) => (
              <div key={i} className="p-4 rounded-lg border border-white/[0.05] bg-white/[0.01]">
                <span className="text-white/25 text-sm">{insight.icon}</span>
                <p className="gs-mono text-[11px] text-zinc-500 mt-2 leading-relaxed">{insight.text}</p>
                <p className="gs-mono text-[10px] text-zinc-700 mt-1">{insight.note}</p>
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
          handleDelete={(showToastFn?: any) => email.handleDelete(showToastFn ?? showToast)}
          handleUndo={() => email.handleUndo(showToast)}
          emailCache={email.emailCache}
          session={session}
          router={router}
        />
      </div>

      <footer className="border-t border-white/[0.04] mt-10 py-5 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="gs-mono text-[10px] text-zinc-800">GhostSpace · 2026</span>
          <span className="gs-mono text-[10px] text-zinc-800">Read-only · Your data stays yours</span>
        </div>
      </footer>
    </main>
  );
}