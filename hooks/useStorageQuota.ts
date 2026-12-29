"use client";

import { useState, useCallback } from "react";
import { createDemoQuota } from "@/lib/demo-data";
import type { DerivedQuota, StorageQuota } from "@/lib/types";

export function useStorageQuota(isDemo = false) {
  const [quota, setQuota] = useState<StorageQuota>({
    used: 0,
    limit: 0,
    usageInDrive: 0,
    usageInDriveTrash: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuota = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setError(null);

      if (isDemo) {
        await new Promise((r) => setTimeout(r, 200));
        setQuota(createDemoQuota());
        setLoading(false);
        return;
      }

      try {
        const url = forceRefresh ? "/api/quota?refresh=true" : "/api/quota";
        const res = await fetch(url, { method: "GET" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || `Quota fetch failed (${res.status})`);
        }

        if (data.quota) {
          setQuota({
            used: Number(data.quota.used || 0),
            limit: Number(data.quota.limit || 0),
            usageInDrive: Number(data.quota.usageInDrive || 0),
            usageInDriveTrash: Number(data.quota.usageInDriveTrash || 0),
          });
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load storage quota";
        console.error("[useStorageQuota] Failed:", err);
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [isDemo]
  );

  const derived: DerivedQuota = (() => {
    const totalUsed = quota.used;
    const totalLimit = quota.limit;
    const driveUsage = quota.usageInDrive;
    const estimatedPhotosUsage = Math.max(0, totalUsed - driveUsage);

    return {
      totalUsed,
      totalLimit,
      totalRemaining: Math.max(0, totalLimit - totalUsed),
      driveUsage,
      estimatedPhotosUsage,
      usedPercentage:
        totalLimit > 0
          ? Math.min(100, Math.round((totalUsed / totalLimit) * 100))
          : 0,
      estimatedPhotoAnalytics: {
        estimatedUsage: estimatedPhotosUsage,
        percentageOfStorage:
          totalUsed > 0
            ? Math.round((estimatedPhotosUsage / totalUsed) * 100)
            : 0,
      },
    };
  })();

  return { quota, derived, loading, error, fetchQuota };
}
