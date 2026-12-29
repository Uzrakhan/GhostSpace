"use client";

import { useState, useRef, useCallback } from "react";
import { createDemoGmailPayload } from "@/lib/demo-data";
import type {
  EmailLabel,
  EmailSummary,
  EmailTab,
  MailStats,
} from "@/lib/types";

interface DeleteAction {
  emails: EmailSummary[];
  source: EmailTab | "mixed";
}

const PAGE_SIZE = 10;

export function useEmailData(isDemo = false) {
  const emailCache = useRef<Map<string, EmailSummary>>(new Map());

  const [heavyEmails, setHeavyEmails] = useState<EmailSummary[]>([]);
  const [promotionsEmails, setPromotionsEmails] = useState<EmailSummary[]>([]);
  const [spamEmails, setSpamEmails] = useState<EmailSummary[]>([]);
  const [labels, setLabels] = useState<EmailLabel[]>([]);
  const [stats, setStats] = useState<MailStats>({
    inbox: 0,
    promotions: 0,
    social: 0,
    spam: 0,
  });

  const [deleteHistory, setDeleteHistory] = useState<DeleteAction[]>([]);
  const [activeTab, setActiveTab] = useState<EmailTab>("large");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [loadingLarge, setLoadingLarge] = useState(true);
  const [loadingPromotions, setLoadingPromotions] = useState(true);
  const [loadingSpam, setLoadingSpam] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cacheSource, setCacheSource] = useState<
    "redis" | "fresh" | "demo" | null
  >(null);

  const fetchAll = useCallback(
    async (forceRefresh = false) => {
      emailCache.current.clear();
      setLoadingLarge(true);
      setLoadingPromotions(true);
      setLoadingSpam(true);
      setError(null);

      if (isDemo) {
        await new Promise((r) => setTimeout(r, 240));
        const demo = createDemoGmailPayload();
        for (const item of [...demo.large, ...demo.promotions, ...demo.spam]) {
          emailCache.current.set(item.id, item);
        }
        setHeavyEmails(demo.large);
        setPromotionsEmails(demo.promotions);
        setSpamEmails(demo.spam);
        setLabels(demo.labels);
        setStats(demo.stats);
        setDeleteHistory([]);
        setSelectedEmails([]);
        setCacheSource("demo");
        setPage(1);
        setLoadingLarge(false);
        setLoadingPromotions(false);
        setLoadingSpam(false);
        return {
          large: demo.large,
          promotions: demo.promotions,
          spam: demo.spam,
        };
      }

      try {
        const url = forceRefresh ? "/api/gmail?refresh=true" : "/api/gmail";
        const res = await fetch(url, { method: "GET" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || `Gmail scan failed (${res.status})`);
        }

        const large: EmailSummary[] = data.large || [];
        const promotions: EmailSummary[] = data.promotions || [];
        const spam: EmailSummary[] = data.spam || [];

        for (const item of [...large, ...promotions, ...spam]) {
          emailCache.current.set(item.id, item);
        }

        setHeavyEmails(large);
        setPromotionsEmails(promotions);
        setSpamEmails(spam);
        setLabels(data.labels || []);
        setStats(
          data.stats || { inbox: 0, promotions: 0, social: 0, spam: 0 }
        );
        setCacheSource(data.source ?? null);
        setPage(1);

        return { large, promotions, spam };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to scan Gmail";
        console.error("[useEmailData] Gmail scan failed:", err);
        setError(message);
        return { large: [], promotions: [], spam: [] };
      } finally {
        setLoadingLarge(false);
        setLoadingPromotions(false);
        setLoadingSpam(false);
      }
    },
    [isDemo]
  );

  const toggleSelect = useCallback((id: string) => {
    setSelectedEmails((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  }, []);

  const removeEmailsByIds = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    const filterOut = (prev: EmailSummary[]) =>
      prev.filter((e) => !idSet.has(e.id));

    setHeavyEmails(filterOut);
    setPromotionsEmails(filterOut);
    setSpamEmails(filterOut);
    setSelectedEmails((prev) => prev.filter((id) => !idSet.has(id)));
  }, []);

  const currentEmails =
    activeTab === "large"
      ? heavyEmails
      : activeTab === "promotions"
      ? promotionsEmails
      : spamEmails;

  const trashEmailsByIds = useCallback(
    async (
      ids: string[],
      showToast: (msg: string) => void,
      options?: { skipConfirm?: boolean; source?: EmailTab | "mixed" }
    ): Promise<{ freed: number; trashedIds: string[] }> => {
      const uniqueIds = Array.from(new Set(ids));
      if (uniqueIds.length === 0) {
        showToast("No emails selected");
        return { freed: 0, trashedIds: [] };
      }

      if (!options?.skipConfirm) {
        const confirmed = confirm(
          `Move ${uniqueIds.length} email${uniqueIds.length !== 1 ? "s" : ""} to trash?`
        );
        if (!confirmed) return { freed: 0, trashedIds: [] };
      }

      const idSet = new Set(uniqueIds);
      const emailLookup = new Map<string, EmailSummary>();
      for (const e of [...heavyEmails, ...promotionsEmails, ...spamEmails]) {
        emailLookup.set(e.id, e);
      }

      try {
        let trashedIds: string[] = [];

        if (isDemo) {
          await new Promise((r) => setTimeout(r, 200));
          trashedIds = uniqueIds.filter((id) => emailLookup.has(id));
        } else {
          const res = await fetch("/api/gmail/trash", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: uniqueIds, action: "trash" }),
          });

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Failed to move emails to trash");
          }

          trashedIds = Array.isArray(data.succeeded) ? data.succeeded : [];
        }

        if (trashedIds.length === 0) {
          showToast("Could not move emails to trash");
          return { freed: 0, trashedIds: [] };
        }

        const deletedEmails = trashedIds
          .map((id) => emailLookup.get(id))
          .filter((e): e is EmailSummary => Boolean(e));

        const freed = deletedEmails.reduce((sum, e) => sum + e.size, 0);

        setDeleteHistory((prev) => [
          ...prev,
          { emails: deletedEmails, source: options?.source ?? activeTab },
        ]);

        removeEmailsByIds(trashedIds);
        showToast(
          `${trashedIds.length} email${trashedIds.length !== 1 ? "s" : ""} moved to trash${isDemo ? " (demo)" : ""}`
        );

        return { freed, trashedIds };
      } catch (err) {
        console.error("[useEmailData] Trash failed:", err);
        showToast("Failed to move emails to trash");
        return { freed: 0, trashedIds: [] };
      } finally {
        setSelectedEmails((prev) => prev.filter((id) => !idSet.has(id)));
      }
    },
    [
      isDemo,
      heavyEmails,
      promotionsEmails,
      spamEmails,
      activeTab,
      removeEmailsByIds,
    ]
  );

  const handleDelete = useCallback(
    async (showToast: (msg: string) => void) => {
      return trashEmailsByIds(selectedEmails, showToast, {
        source: activeTab,
      });
    },
    [selectedEmails, trashEmailsByIds, activeTab]
  );

  const handleUndo = useCallback(
    async (showToast: (msg: string) => void) => {
      if (deleteHistory.length === 0) return;

      const lastAction = deleteHistory[deleteHistory.length - 1];
      const idsToRestore = lastAction.emails.map((e) => e.id);

      try {
        let restoredIds = new Set<string>();

        if (isDemo) {
          await new Promise((r) => setTimeout(r, 150));
          restoredIds = new Set(idsToRestore);
        } else {
          const res = await fetch("/api/gmail/trash", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: idsToRestore, action: "untrash" }),
          });

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Failed to restore emails");
          }

          restoredIds = new Set<string>(data.succeeded || []);
        }

        const restoredEmails = lastAction.emails.filter((e) =>
          restoredIds.has(e.id)
        );

        if (restoredEmails.length === 0) {
          showToast("Failed to restore emails from Gmail Trash");
          return;
        }

        setDeleteHistory((prev) => prev.slice(0, -1));

        if (lastAction.source === "large") {
          setHeavyEmails((prev) => [...restoredEmails, ...prev]);
        } else if (lastAction.source === "promotions") {
          setPromotionsEmails((prev) => [...restoredEmails, ...prev]);
        } else if (lastAction.source === "spam") {
          setSpamEmails((prev) => [...restoredEmails, ...prev]);
        } else {
          setHeavyEmails((prev) => [
            ...restoredEmails.filter((e) => e.size >= 1024 * 1024),
            ...prev,
          ]);
          setPromotionsEmails((prev) => [
            ...restoredEmails.filter((e) => e.size < 1024 * 1024),
            ...prev,
          ]);
        }

        showToast(
          `Restored ${restoredEmails.length} email${restoredEmails.length !== 1 ? "s" : ""} from Trash${isDemo ? " (demo)" : ""}`
        );
      } catch (err) {
        console.error("[useEmailData] Untrash failed:", err);
        showToast("Failed to restore emails");
      }
    },
    [isDemo, deleteHistory]
  );

  const isLoading =
    activeTab === "large"
      ? loadingLarge
      : activeTab === "promotions"
      ? loadingPromotions
      : loadingSpam;

  const paginatedEmails = currentEmails.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const totalSize = heavyEmails.reduce((sum, e) => sum + e.size, 0);
  const spamSize = spamEmails.reduce((sum, e) => sum + e.size, 0);
  const promotionsSize = promotionsEmails.reduce((sum, e) => sum + e.size, 0);
  const sortedEmails = [...heavyEmails].sort((a, b) => b.size - a.size);

  return {
    heavyEmails,
    promotionsEmails,
    spamEmails,
    labels,
    stats,
    currentEmails,
    paginatedEmails,
    sortedEmails,
    totalSize,
    spamSize,
    promotionsSize,
    activeTab,
    setActiveTab,
    selectedEmails,
    setSelectedEmails,
    page,
    setPage,
    PAGE_SIZE,
    isLoading,
    loadingLarge,
    loadingPromotions,
    loadingSpam,
    error,
    cacheSource,
    deleteHistory,
    toggleSelect,
    removeEmailsByIds,
    trashEmailsByIds,
    handleDelete,
    handleUndo,
    fetchAll,
    emailCache,
  };
}
