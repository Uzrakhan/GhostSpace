import type { DriveFileItem } from "@/lib/types";

export const formatSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0.00 MB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(2)} MB`;
};

export const getFileIcon = (mime: string): string => {
  const m = (mime || "").toLowerCase();
  if (m.includes("video")) return "🎥";
  if (m.includes("image")) return "🖼️";
  if (m.includes("pdf")) return "📄";
  if (m.includes("zip") || m.includes("rar") || m.includes("tar") || m.includes("7z")) return "🗜️";
  return "📁";
};

export const getCleanupReason = (file: Pick<DriveFileItem, "size" | "mimeType" | "createdTime" | "modifiedTime">): string => {
  const sizeMB = Number(file.size) / (1024 * 1024);
  const mime = (file.mimeType || "").toLowerCase();
  const ts = new Date(file.modifiedTime || file.createdTime || 0).getTime();
  const twoYearsAgoMs = Date.now() - 1000 * 60 * 60 * 24 * 365 * 2;

  if (mime.includes("video")) return "Large video file";
  if (mime.includes("zip") || mime.includes("rar") || mime.includes("tar") || mime.includes("7z")) {
    return "Compressed archive";
  }
  if (ts > 0 && ts < twoYearsAgoMs) return "Untouched for 2+ years";
  if (sizeMB > 100) return "Large storage consumer";
  return "Potential cleanup candidate";
};
