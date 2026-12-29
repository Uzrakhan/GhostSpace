"use client";

import { useState, useCallback } from "react";
import { createDemoDriveAnalytics } from "@/lib/demo-data";
import type {
  CleanupCategory,
  DriveFileItem,
  DuplicateGroup,
} from "@/lib/types";

export function useDriveData(isDemo = false) {
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveSize, setDriveSize] = useState(0);
  const [largestDriveFiles, setLargestDriveFiles] = useState<DriveFileItem[]>([]);
  const [cleanupCandidates, setCleanupCandidates] = useState<DriveFileItem[]>([]);
  const [cleanupCategories, setCleanupCategories] = useState<CleanupCategory[]>([]);
  const [duplicateFiles, setDuplicateFiles] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cacheSource, setCacheSource] = useState<
    "redis" | "fresh" | "demo" | null
  >(null);

  const fetchDriveData = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setError(null);

      if (isDemo) {
        await new Promise((r) => setTimeout(r, 280));
        const demo = createDemoDriveAnalytics();
        setDriveFiles(demo.driveFiles);
        setLargestDriveFiles(demo.largestDriveFiles);
        setCleanupCandidates(demo.cleanupCandidates);
        setCleanupCategories(demo.cleanupCategories);
        setDuplicateFiles(demo.duplicateFiles);
        setDriveSize(demo.driveSize);
        setCacheSource("demo");
        setLoading(false);
        return;
      }

      try {
        const url = forceRefresh
          ? "/api/dashboard?refresh=true"
          : "/api/dashboard";
        const res = await fetch(url, { method: "GET" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || `Drive scan failed (${res.status})`);
        }

        setDriveFiles(data.driveFiles || []);
        setLargestDriveFiles(data.largestDriveFiles || []);
        setCleanupCandidates(data.cleanupCandidates || []);
        setCleanupCategories(data.cleanupCategories || []);
        setDuplicateFiles(data.duplicateFiles || []);
        setDriveSize(data.driveSize || 0);
        setCacheSource(data.source ?? null);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to scan Google Drive";
        console.error("[useDriveData] Drive scan failed:", err);
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [isDemo]
  );

  const removeFiles = useCallback((ids: string[]) => {
    const idSet = new Set(ids);

    setDriveFiles((prev) => {
      const removedBytes = prev
        .filter((f) => idSet.has(f.id))
        .reduce((sum, f) => sum + Number(f.size || 0), 0);
      setDriveSize((size) => Math.max(0, size - removedBytes));
      return prev.filter((f) => !idSet.has(f.id));
    });

    setLargestDriveFiles((prev) => prev.filter((f) => !idSet.has(f.id)));
    setCleanupCandidates((prev) => prev.filter((f) => !idSet.has(f.id)));

    setCleanupCategories((prev) =>
      prev.map((cat) => {
        const remaining = cat.files.filter((f) => !idSet.has(f.id));
        return {
          ...cat,
          files: remaining,
          totalSize: remaining.reduce((sum, f) => sum + Number(f.size || 0), 0),
        };
      })
    );

    setDuplicateFiles((prev) =>
      prev
        .map((group) => {
          const remaining = group.files.filter((f) => !idSet.has(f.id));
          return {
            ...group,
            files: remaining,
            count: remaining.length,
            wastedSpace:
              remaining.length > 1
                ? group.size * (remaining.length - 1)
                : 0,
          };
        })
        .filter((group) => group.count > 1)
    );
  }, []);

  const deleteFiles = useCallback(
    async (ids: string[]): Promise<{ freed: number; deleted: string[] }> => {
      if (ids.length === 0) return { freed: 0, deleted: [] };

      const fileById = new Map<string, DriveFileItem>();
      for (const f of [...driveFiles, ...largestDriveFiles, ...cleanupCandidates]) {
        fileById.set(f.id, f);
      }

      if (isDemo) {
        await new Promise((r) => setTimeout(r, 300));
        const deleted = ids.filter((id) => fileById.has(id));
        const freed = deleted.reduce(
          (sum, id) => sum + Number(fileById.get(id)?.size ?? 0),
          0
        );
        if (deleted.length > 0) {
          removeFiles(deleted);
        }
        return { freed, deleted };
      }

      const res = await fetch("/api/drive/trash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to move Drive files to trash");
      }

      const deleted: string[] = Array.isArray(data.deleted) ? data.deleted : [];
      const freed = deleted.reduce(
        (sum, id) => sum + Number(fileById.get(id)?.size ?? 0),
        0
      );

      if (deleted.length > 0) {
        removeFiles(deleted);
      }

      return { freed, deleted };
    },
    [isDemo, driveFiles, largestDriveFiles, cleanupCandidates, removeFiles]
  );

  return {
    driveFiles,
    driveSize,
    largestDriveFiles,
    cleanupCandidates,
    cleanupCategories,
    duplicateFiles,
    loading,
    error,
    cacheSource,
    fetchDriveData,
    removeFiles,
    deleteFiles,
  };
}
