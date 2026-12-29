import { NextResponse, type NextRequest } from "next/server";
import { requireGoogleAuth } from "@/lib/auth";
import { invalidateUserCache } from "@/lib/cache";

const MAX_BATCH_IDS = 100;
const CONCURRENCY = 5;

export async function POST(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { accessToken, userId } = authResult.auth;

  let body: { ids?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    !Array.isArray(body.ids) ||
    body.ids.length === 0 ||
    body.ids.length > MAX_BATCH_IDS ||
    !body.ids.every((id) => typeof id === "string" && id.trim().length > 0)
  ) {
    return NextResponse.json(
      { error: `ids must be an array of 1–${MAX_BATCH_IDS} file IDs` },
      { status: 400 }
    );
  }

  const ids = body.ids as string[];
  const deleted: string[] = [];
  const failed: string[] = [];

  for (let i = 0; i < ids.length; i += CONCURRENCY) {
    const batch = ids.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map(async (id) => {
        const res = await fetch(
          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ trashed: true }),
          }
        );

        if (!res.ok) {
          throw new Error(`Drive PATCH failed with ${res.status}`);
        }
        return id;
      })
    );

    results.forEach((result, idx) => {
      const id = batch[idx];
      if (result.status === "fulfilled") {
        deleted.push(id);
      } else {
        failed.push(id);
      }
    });
  }

  if (deleted.length > 0) {
    await invalidateUserCache(userId, ["drive-analytics", "storage-quota"]);
  }

  return NextResponse.json({
    deleted,
    failed,
  });
}
