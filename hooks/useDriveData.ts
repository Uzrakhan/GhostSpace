"use client";
import { useState, useCallback } from "react";

export function useDriveData(accessToken: string | undefined) {
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [driveSize, setDriveSize] = useState(0);
  const [largestDriveFiles, setLargestDriveFiles] = useState<any[]>([]);
  const [cleanupCandidates, setCleanupCandidates] = useState<any[]>([]);
  const [cleanupCategories, setCleanupCategories] = useState<any[]>([]);
  const [duplicateFiles, setDuplicateFiles] = useState<any[]>([]);
  const [photoAnalytics, setPhotoAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  
  const fetchDriveData = useCallback(async () => {
    if (!accessToken) {
        console.warn("Drive scan skipped: No access token");
        setLoading(false);
        return;
    }

    setLoading(true);

    try {
        const res = await fetch("/api/dashboard", {
            method: "GET",
            headers: {
                authorization: accessToken,
            },
        });

        const data = await res.json();

        console.log("Dashboard API status:", res.status);
        console.log("Dashboard API response:", data);

        if (!res.ok) {
            throw new Error(data.error || `Dashboard API failed: ${res.status}`);
        }

        console.log("Drive diagnostics:", {
            driveFiles: data.driveFiles?.length,
            largestDriveFiles: data.largestDriveFiles?.length,
            cleanupCandidates: data.cleanupCandidates?.length,
            cleanupCategories: data.cleanupCategories?.length,
            duplicateFiles: data.duplicateFiles?.length,
            driveSize: data.driveSize,
        });

        setDriveFiles(data.driveFiles || []);
        setLargestDriveFiles(data.largestDriveFiles || []);
        setCleanupCandidates(data.cleanupCandidates || []);
        setCleanupCategories(data.cleanupCategories || []);
        setDuplicateFiles(data.duplicateFiles || []);
        setDriveSize(data.driveSize || 0);
        setPhotoAnalytics(data.photoAnalytics || null);

    } catch (error) {
        console.error("Drive scan failed:", error);
    } finally {
        setLoading(false);
    }
  }, [accessToken]);

  const removeFiles = (ids: string[]) => {
    const idSet = new Set(ids)
    setDriveFiles(prev => prev.filter(f => !idSet.has(f.id)))
    setLargestDriveFiles(prev => prev.filter(f => !idSet.has(f.id)));
    setCleanupCandidates(prev => prev.filter(f => !idSet.has(f.id)));
  }

  const deleteFiles = async (ids: string[]): Promise<{ freed: number; deleted: string[] }> => {
  if (!accessToken) return { freed: 0, deleted: [] };

  const allFiles = [...largestDriveFiles, ...cleanupCandidates, ...driveFiles]
    .filter((f, i, arr) => arr.findIndex(x => x.id === f.id) === i);

  const results = await Promise.allSettled(
    ids.map(async (id) => {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ trashed: true }),
      });

      // PATCH returns 200 with updated file object, not 204
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error(`Drive PATCH failed for ${id}:`, res.status, JSON.stringify(err));
        throw new Error(`${res.status}`);
      }

      const updated = await res.json();
      console.log(`Trashed ${id}:`, updated.trashed); // should log true
      return id;
    })
  );

  const deleted: string[] = [];
  let freed = 0;

  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      const id = ids[i];
      deleted.push(id);
      const file = allFiles.find(f => f.id === id);
      freed += Number(file?.size ?? 0);
    }
  });

  removeFiles(deleted);
  return { freed, deleted };
};
  return {
    driveFiles, driveSize, largestDriveFiles,
    cleanupCandidates, cleanupCategories,
    duplicateFiles, photoAnalytics,
    loading,
    fetchDriveData,
    removeFiles, 
    deleteFiles,
  };
}