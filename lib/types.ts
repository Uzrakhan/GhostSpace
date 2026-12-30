export type EmailTab = "large" | "promotions" | "spam";

export interface EmailSummary {
  id: string;
  subject: string;
  from: string;
  fromEmail: string;
  date: string;
  isoDate: string;
  size: number;
}

export interface EmailLabel {
  id: string;
  name: string;
}

export interface MailStats {
  inbox: number;
  promotions: number;
  social: number;
  spam: number;
}

export interface DriveFileItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  createdTime: string;
  modifiedTime?: string;
  webViewLink?: string;
  md5Checksum?: string;
}

export interface CleanupCategory {
  title: string;
  icon: string;
  files: DriveFileItem[];
  totalSize: number;
}

export interface DuplicateGroup {
  name: string;
  size: number;
  mimeType: string;
  count: number;
  wastedSpace: number;
  matchType: "md5" | "name-size";
  files: DriveFileItem[];
}

export interface DriveAnalytics {
  driveFiles: DriveFileItem[];
  largestDriveFiles: DriveFileItem[];
  cleanupCandidates: DriveFileItem[];
  cleanupCategories: CleanupCategory[];
  duplicateFiles: DuplicateGroup[];
  driveSize: number;
}

export interface StorageQuota {
  used: number;
  limit: number;
  usageInDrive: number;
  usageInDriveTrash: number;
}

export interface DerivedQuota {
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

export interface AICleanupItem {
  id: string;
  kind: "drive" | "gmail";
  label: string;
  detail: string;
  size: number;
  risk: "zero" | "low" | "review";
  reason: string;
}

export interface AICleanupPlan {
  title: string;
  summary: string;
  riskLevel: "zero" | "low" | "moderate";
  estimatedBytes: number;
  items: AICleanupItem[];
}

export interface SessionActionLog {
  id: string;
  label: string;
  freedBytes: number;
  driveIds: string[];
  gmailIds: string[];
  timestamp: string;
  undone?: boolean;
}

