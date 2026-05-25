"use client";
import { useState, useCallback } from "react";

interface StorageQuota {
  used: number;
  limit: number;
  usageInDrive: number;
  usageInDriveTrash: number;
}

interface DerivedQuota {
  totalUsed: number;
  totalLimit: number;
  totalRemaining: number;
  driveUsage: number;
  estimatedPhotosUsage: number;
  usedPercentage: number;
  estimatedPhotoAnalytics: {
    estimatedUsage: number;
    percentageOfStorage: number;
  };
}

export function useStorageQuota(accessToken: string | undefined) {
  const [quota, setQuota] = useState<StorageQuota>({
    used: 0,
    limit: 0,
    usageInDrive: 0,
    usageInDriveTrash: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchQuota = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);

    const res = await fetch(
      "https://www.googleapis.com/drive/v3/about?fields=storageQuota",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const data = await res.json();

    if (data.storageQuota) {
      setQuota({
        used: Number(data.storageQuota.usage),
        limit: Number(data.storageQuota.limit),
        usageInDrive: Number(data.storageQuota.usageInDrive),
        usageInDriveTrash: Number(data.storageQuota.usageInDriveTrash),
      });
    }
    setLoading(false);
  }, [accessToken]);

  const derived: DerivedQuota = (() => {
    const totalUsed = quota.used;
    const totalLimit = quota.limit;
    const driveUsage = quota.usageInDrive;
    const estimatedPhotosUsage = Math.max(0, totalUsed - driveUsage);

    return {
      totalUsed,
      totalLimit,
      totalRemaining: totalLimit - totalUsed,
      driveUsage,
      estimatedPhotosUsage,
      usedPercentage: totalLimit > 0
        ? Math.min(100, Math.round((totalUsed / totalLimit) * 100))
        : 0,
      estimatedPhotoAnalytics: {
        estimatedUsage: estimatedPhotosUsage,
        percentageOfStorage: totalUsed > 0
          ? Math.round((estimatedPhotosUsage / totalUsed) * 100)
          : 0,
      },
    };
  })();

  return { quota, derived, loading, fetchQuota };
}