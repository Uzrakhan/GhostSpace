import { NextResponse, type NextRequest } from "next/server";
import { requireGoogleAuth } from "@/lib/auth";
import { getCached, setCached } from "@/lib/cache";
import type { StorageQuota } from "@/lib/types";

const QUOTA_CACHE_SCOPE = "storage-quota";
const QUOTA_CACHE_TTL = 60 * 5; // 5 minutes

export async function GET(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { accessToken, userId } = authResult.auth;
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";

  try {
    if (!forceRefresh) {
      const cached = await getCached<StorageQuota>(userId, QUOTA_CACHE_SCOPE);
      if (cached) {
        return NextResponse.json({
          source: "redis",
          quota: cached,
        });
      }
    }

    const res = await fetch(
      "https://www.googleapis.com/drive/v3/about?fields=storageQuota",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.error("[api/quota] Drive about API error:", res.status);
      return NextResponse.json(
        { error: "Failed to fetch storage quota" },
        { status: res.status === 401 ? 401 : 502 }
      );
    }

    const data = await res.json();
    const raw = data.storageQuota ?? {};

    const quota: StorageQuota = {
      used: Number(raw.usage ?? 0),
      limit: Number(raw.limit ?? 0),
      usageInDrive: Number(raw.usageInDrive ?? 0),
      usageInDriveTrash: Number(raw.usageInDriveTrash ?? 0),
    };

    await setCached(userId, QUOTA_CACHE_SCOPE, quota, QUOTA_CACHE_TTL);

    return NextResponse.json({
      source: "fresh",
      quota,
    });
  } catch (error) {
    console.error("[api/quota] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch storage quota" },
      { status: 500 }
    );
  }
}
