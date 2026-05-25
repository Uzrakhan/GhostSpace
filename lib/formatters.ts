export const formatSize = (bytes: number): string => {
  const mb = bytes / (1024 * 1024);
  if (mb > 1024) return (mb / 1024).toFixed(2) + " GB";
  return mb.toFixed(2) + " MB";
};

export const getFileIcon = (mime: string): string => {
  if (mime.includes("video")) return "🎥";
  if (mime.includes("image")) return "🖼️";
  if (mime.includes("pdf")) return "📄";
  if (mime.includes("zip")) return "🗜️";
  return "📁";
};

export const getCleanupReason = (file: any): string => {
  const sizeMB = Number(file.size) / (1024 * 1024);
  const mime = file.mimeType || "";
  const createdYear = new Date(file.createdTime).getFullYear();

  if (mime.includes("video")) return "Large video file";
  if (mime.includes("zip") || mime.includes("rar")) return "Compressed archive";
  if (createdYear < 2024) return "Old unused file";
  if (sizeMB > 100) return "Large storage consumer";
  return "Potential cleanup candidate";
};