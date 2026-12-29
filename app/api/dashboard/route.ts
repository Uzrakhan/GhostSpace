import { NextResponse, type NextRequest } from "next/server";
import { requireGoogleAuth } from "@/lib/auth";
import { getCached, setCached } from "@/lib/cache";
import type {
  CleanupCategory,
  DriveAnalytics,
  DriveFileItem,
  DuplicateGroup,
} from "@/lib/types";

const DRIVE_CACHE_SCOPE = "drive-analytics";
const DRIVE_CACHE_TTL = 60 * 15; // 15 minutes
const MAX_DRIVE_PAGES = 20; // Cap at 20,000 files to protect serverless timeouts

interface RawDriveFile {
  id: string;
  name?: string;
  size?: string;
  mimeType?: string;
  createdTime?: string;
  modifiedTime?: string;
  webViewLink?: string;
  md5Checksum?: string;
}

async function getDriveData(accessToken: string): Promise<DriveFileItem[]> {
  const allFiles: DriveFileItem[] = [];
  let pageToken: string | undefined;
  let pages = 0;

  do {
    const params = new URLSearchParams({
      pageSize: "1000",
      q: "trashed = false and 'me' in owners",
      fields:
        "nextPageToken,files(id,name,size,mimeType,createdTime,modifiedTime,webViewLink,md5Checksum)",
    });

    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      console.error("[drive] API error:", res.status, errorText);
      throw new Error(`Google Drive API returned ${res.status}`);
    }

    const data = (await res.json()) as {
      files?: RawDriveFile[];
      nextPageToken?: string;
    };

    for (const f of data.files ?? []) {
      const parsedSize = Number(f.size ?? 0);
      if (!f.id || !Number.isFinite(parsedSize) || parsedSize <= 0) continue;

      allFiles.push({
        id: f.id,
        name: f.name ?? "Untitled file",
        size: parsedSize,
        mimeType: f.mimeType ?? "application/octet-stream",
        createdTime: f.createdTime ?? "",
        modifiedTime: f.modifiedTime,
        webViewLink: f.webViewLink,
        md5Checksum: f.md5Checksum,
      });
    }

    pageToken = data.nextPageToken;
    pages += 1;
  } while (pageToken && pages < MAX_DRIVE_PAGES);

  return allFiles;
}

function analyzeDrive(files: DriveFileItem[]): DriveAnalytics {
  const sortedFiles = [...files].sort((a, b) => b.size - a.size);
  const largestDriveFiles = sortedFiles.slice(0, 10);

  const twoYearsAgoMs = Date.now() - 1000 * 60 * 60 * 24 * 365 * 2;

  const cleanupCandidates = sortedFiles
    .filter((file) => {
      const sizeMB = file.size / (1024 * 1024);
      const mime = file.mimeType.toLowerCase();
      const timestamp = new Date(
        file.modifiedTime || file.createdTime || 0
      ).getTime();

      return (
        sizeMB > 100 ||
        mime.includes("video") ||
        mime.includes("zip") ||
        mime.includes("rar") ||
        (timestamp > 0 && timestamp < twoYearsAgoMs)
      );
    })
    .slice(0, 12);

  const buildCategory = (
    title: string,
    icon: string,
    catFiles: DriveFileItem[]
  ): CleanupCategory => ({
    title,
    icon,
    files: catFiles,
    totalSize: catFiles.reduce((acc, file) => acc + file.size, 0),
  });

  const cleanupCategories: CleanupCategory[] = [
    buildCategory(
      "Large Videos",
      "🎥",
      sortedFiles.filter((file) => file.mimeType.includes("video"))
    ),
    buildCategory(
      "Archives",
      "🗜️",
      sortedFiles.filter(
        (file) =>
          file.mimeType.includes("zip") ||
          file.mimeType.includes("rar") ||
          file.mimeType.includes("tar") ||
          file.mimeType.includes("7z")
      )
    ),
    buildCategory(
      "PDF Documents",
      "📄",
      sortedFiles.filter((file) => file.mimeType.includes("pdf"))
    ),
    buildCategory(
      "Old Files (2y+)",
      "🕒",
      sortedFiles.filter((file) => {
        const ts = new Date(
          file.modifiedTime || file.createdTime || 0
        ).getTime();
        return ts > 0 && ts < twoYearsAgoMs;
      })
    ),
  ];

  // Duplicate detection: prefer exact MD5 content hash, fallback to name+size
  const duplicateMap = new Map<
    string,
    { matchType: "md5" | "name-size"; files: DriveFileItem[] }
  >();

  for (const file of sortedFiles) {
    if (!file.size) continue;

    const hasMd5 = Boolean(file.md5Checksum);
    const key = hasMd5
      ? `md5:${file.md5Checksum}`
      : `ns:${file.name.toLowerCase()}::${file.size}`;

    const existing = duplicateMap.get(key);
    if (existing) {
      existing.files.push(file);
    } else {
      duplicateMap.set(key, {
        matchType: hasMd5 ? "md5" : "name-size",
        files: [file],
      });
    }
  }

  const duplicateFiles: DuplicateGroup[] = Array.from(duplicateMap.values())
    .filter((entry) => entry.files.length > 1)
    .map((entry) => {
      const primary = entry.files[0];
      return {
        name: primary.name,
        size: primary.size,
        mimeType: primary.mimeType,
        count: entry.files.length,
        wastedSpace: primary.size * (entry.files.length - 1),
        matchType: entry.matchType,
        files: entry.files,
      };
    })
    .sort((a, b) => b.wastedSpace - a.wastedSpace)
    .slice(0, 15);

  const driveSize = sortedFiles.reduce((sum, file) => sum + file.size, 0);

  return {
    driveFiles: sortedFiles,
    largestDriveFiles,
    cleanupCandidates,
    cleanupCategories,
    duplicateFiles,
    driveSize,
  };
}

export async function GET(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { accessToken, userId } = authResult.auth;
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";

  try {
    if (!forceRefresh) {
      const cached = await getCached<DriveAnalytics>(userId, DRIVE_CACHE_SCOPE);
      if (cached) {
        return NextResponse.json({
          success: true,
          source: "redis",
          ...cached,
        });
      }
    }

    const files = await getDriveData(accessToken);
    const analytics = analyzeDrive(files);

    await setCached(userId, DRIVE_CACHE_SCOPE, analytics, DRIVE_CACHE_TTL);

    return NextResponse.json({
      success: true,
      source: "fresh",
      ...analytics,
    });
  } catch (error) {
    console.error("[api/dashboard] Error:", error);
    return NextResponse.json(
      { error: "Failed to scan Google Drive files" },
      { status: 500 }
    );
  }
}
