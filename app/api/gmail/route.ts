import { NextResponse, type NextRequest } from "next/server";
import { requireGoogleAuth } from "@/lib/auth";
import { getCached, setCached } from "@/lib/cache";
import type { EmailLabel, EmailSummary, MailStats } from "@/lib/types";

const GMAIL_CACHE_SCOPE = "gmail-scan";
const GMAIL_CACHE_TTL = 60 * 15; // 15 minutes
const MAX_EMAILS_PER_QUERY = 50;
const METADATA_BATCH_SIZE = 10;

interface GmailHeader {
  name?: string;
  value?: string;
}

interface GmailPayload {
  large: EmailSummary[];
  promotions: EmailSummary[];
  spam: EmailSummary[];
  labels: EmailLabel[];
  stats: MailStats;
}

function parseFromHeader(fromRaw: string): { from: string; fromEmail: string } {
  const angleMatch = fromRaw.match(/<([^>]+)>/);
  const plainEmailMatch = fromRaw.match(/[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  const fromEmail = (angleMatch?.[1] ?? plainEmailMatch?.[0] ?? "").trim().toLowerCase();

  const displayName = fromRaw
    .split("<")[0]
    .replace(/^["']|["']$/g, "")
    .trim();

  return {
    from: displayName || fromEmail || "Unknown",
    fromEmail: fromEmail || displayName || "unknown",
  };
}

async function fetchEmailsByQuery(
  accessToken: string,
  query: string
): Promise<EmailSummary[]> {
  const messageIds: string[] = [];
  let pageToken: string | undefined;

  while (messageIds.length < MAX_EMAILS_PER_QUERY) {
    const params = new URLSearchParams({
      q: query,
      maxResults: String(Math.min(50, MAX_EMAILS_PER_QUERY - messageIds.length)),
    });
    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (!listRes.ok) {
      console.error(`[gmail] list failed (${query}):`, listRes.status);
      break;
    }

    const data = (await listRes.json()) as {
      messages?: Array<{ id: string }>;
      nextPageToken?: string;
    };

    for (const msg of data.messages ?? []) {
      if (msg.id) messageIds.push(msg.id);
    }

    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  const results: EmailSummary[] = [];

  for (let i = 0; i < messageIds.length; i += METADATA_BATCH_SIZE) {
    const batch = messageIds.slice(i, i + METADATA_BATCH_SIZE);

    const batchResults = await Promise.all(
      batch.map(async (id): Promise<EmailSummary | null> => {
        const res = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: "no-store",
          }
        );

        if (!res.ok) return null;

        const data = (await res.json()) as {
          id?: string;
          sizeEstimate?: number;
          payload?: { headers?: GmailHeader[] };
        };

        const headers = data.payload?.headers ?? [];
        const getHeader = (name: string) =>
          headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())
            ?.value ?? "";

        const fromRaw = getHeader("From") || "Unknown";
        const { from, fromEmail } = parseFromHeader(fromRaw);
        const rawSubject = getHeader("Subject").trim();
        const subject = rawSubject || `Email from ${from}`;

        const dateRaw = getHeader("Date");
        const parsedDate = dateRaw ? new Date(dateRaw) : null;
        const isValidDate =
          parsedDate !== null && !Number.isNaN(parsedDate.getTime());

        return {
          id: data.id ?? id,
          subject,
          from,
          fromEmail,
          date: isValidDate ? parsedDate.toLocaleDateString() : "",
          isoDate: isValidDate ? parsedDate.toISOString() : "",
          size: Number(data.sizeEstimate ?? 0),
        };
      })
    );

    for (const item of batchResults) {
      if (item) results.push(item);
    }
  }

  return results;
}

async function fetchLabels(accessToken: string): Promise<EmailLabel[]> {
  const res = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/labels",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { labels?: Array<{ id?: string; name?: string }> };
  return (data.labels ?? [])
    .filter((l): l is { id: string; name: string } => Boolean(l.id && l.name))
    .map((l) => ({ id: l.id, name: l.name }));
}

async function fetchMailStats(accessToken: string): Promise<MailStats> {
  const queries: Record<keyof MailStats, string> = {
    inbox: "in:inbox -category:promotions -category:social",
    promotions: "category:promotions",
    social: "category:social",
    spam: "in:spam",
  };

  const entries = await Promise.all(
    (Object.entries(queries) as [keyof MailStats, string][]).map(
      async ([key, q]) => {
        const res = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(q)}&maxResults=1`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: "no-store",
          }
        );
        if (!res.ok) return [key, 0] as const;
        const data = (await res.json()) as { resultSizeEstimate?: number };
        return [key, Number(data.resultSizeEstimate ?? 0)] as const;
      }
    )
  );

  return Object.fromEntries(entries) as unknown as MailStats;
}

export async function GET(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { accessToken, userId } = authResult.auth;
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";

  try {
    if (!forceRefresh) {
      const cached = await getCached<GmailPayload>(userId, GMAIL_CACHE_SCOPE);
      if (cached) {
        return NextResponse.json({
          success: true,
          source: "redis",
          ...cached,
        });
      }
    }

    const [large, promotions, spam, labels, stats] = await Promise.all([
      fetchEmailsByQuery(accessToken, "has:attachment larger:1M"),
      fetchEmailsByQuery(accessToken, "category:promotions"),
      fetchEmailsByQuery(accessToken, "in:spam"),
      fetchLabels(accessToken),
      fetchMailStats(accessToken),
    ]);

    const payload: GmailPayload = {
      large,
      promotions,
      spam,
      labels,
      stats,
    };

    await setCached(userId, GMAIL_CACHE_SCOPE, payload, GMAIL_CACHE_TTL);

    return NextResponse.json({
      success: true,
      source: "fresh",
      ...payload,
    });
  } catch (error) {
    console.error("[api/gmail] Error:", error);
    return NextResponse.json(
      { error: "Failed to scan Gmail messages" },
      { status: 500 }
    );
  }
}
