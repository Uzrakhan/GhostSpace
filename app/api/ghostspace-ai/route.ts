import { NextResponse, type NextRequest } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireGoogleAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/cache";
import { formatSize } from "@/lib/formatters";
import type { AICleanupItem, AICleanupPlan } from "@/lib/types";

const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_SEC = 60 * 10;

interface CatalogEntry {
  id: string;
  kind: "drive" | "gmail";
  label: string;
  detail: string;
  size: number;
  defaultRisk: "zero" | "low" | "review";
  tags: string[];
}

interface RawGeminiAgentResponse {
  message?: string;
  plan?: {
    title?: string;
    summary?: string;
    riskLevel?: "zero" | "low" | "moderate";
    selected?: Array<{
      id?: string;
      kind?: "drive" | "gmail";
      reason?: string;
    }>;
  } | null;
}

function sanitizeCatalog(raw: unknown): CatalogEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is CatalogEntry =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        (item.kind === "drive" || item.kind === "gmail") &&
        typeof item.label === "string" &&
        typeof item.size === "number"
    )
    .slice(0, 60)
    .map((item) => ({
      id: item.id,
      kind: item.kind,
      label: item.label.slice(0, 140),
      detail: typeof item.detail === "string" ? item.detail.slice(0, 120) : "",
      size: Math.max(0, Number(item.size)),
      defaultRisk:
        item.defaultRisk === "zero" || item.defaultRisk === "low"
          ? item.defaultRisk
          : "review",
      tags: Array.isArray(item.tags)
        ? item.tags.filter((t): t is string => typeof t === "string").slice(0, 5)
        : [],
    }));
}

export async function POST(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { userId } = authResult.auth;

  const rateLimit = await checkRateLimit(
    userId,
    "ghostspace-ai",
    RATE_LIMIT_REQUESTS,
    RATE_LIMIT_WINDOW_SEC
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Try again in ${rateLimit.resetInSeconds}s.`,
      },
      { status: 429 }
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "AI agent is not configured on the server." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const question =
    typeof body.question === "string" ? body.question.trim().slice(0, 600) : "";

  if (!question) {
    return NextResponse.json(
      { error: "Please enter a cleanup goal or question." },
      { status: 400 }
    );
  }

  const catalog = sanitizeCatalog(body.catalog);
  const catalogByKey = new Map(
    catalog.map((item) => [`${item.kind}:${item.id}`, item])
  );

  const usedPercentage =
    typeof body.usedPercentage === "number" ? body.usedPercentage : 0;
  const totalUsed = typeof body.totalUsed === "number" ? body.totalUsed : 0;
  const totalLimit = typeof body.totalLimit === "number" ? body.totalLimit : 0;

  const catalogSummary = catalog
    .map(
      (c) =>
        `{"id":"${c.id}","kind":"${c.kind}","label":"${c.label.replace(/"/g, "'")}","detail":"${c.detail.replace(/"/g, "'")}","sizeBytes":${c.size},"size":"${formatSize(c.size)}","risk":"${c.defaultRisk}","tags":${JSON.stringify(c.tags)}}`
    )
    .join("\n");

  const prompt = `You are GhostSpace AI, an executable Google storage cleanup agent.

Account Quota:
- Used: ${formatSize(totalUsed)} of ${formatSize(totalLimit)} (${usedPercentage}%)
- Bytes needed to reach 60%: ${formatSize(Math.max(0, totalUsed - totalLimit * 0.6))}

Candidate Catalog (ONLY select IDs that exist verbatim below):
${catalogSummary || "(No items in catalog)"}

User Goal / Request:
"${question}"

Respond STRICTLY as a JSON object with this schema:
{
  "message": "Concise 1-2 sentence explanation grounded in exact numbers.",
  "plan": {
    "title": "Short 3-6 word plan title",
    "summary": "1-sentence summary of what will be moved to 30-day Trash",
    "riskLevel": "zero" | "low" | "moderate",
    "selected": [
      { "id": "exact_id_from_catalog", "kind": "drive" | "gmail", "reason": "Short reason (max 12 words)" }
    ]
  } | null
}

Rules:
- Respect ALL user exclusions strictly (e.g. "without PDFs", "only safe", specific sender domains).
- Prioritize "zero" risk (exact MD5 duplicate copies, spam) then "low" risk (old promos), before "review" items.
- Select at most 18 items.
- Never invent IDs. If the user is only asking a general question or no matching items exist, set "plan": null.`;

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text?.trim() || "";
    let parsed: RawGeminiAgentResponse = {};
    try {
      parsed = JSON.parse(rawText) as RawGeminiAgentResponse;
    } catch {
      return NextResponse.json({
        message: rawText || "Could not parse a cleanup plan.",
        plan: null,
        remaining: rateLimit.remaining,
      });
    }

    // Server-side verification: hydrate ONLY real IDs from caller catalog and compute exact bytes
    let verifiedPlan: AICleanupPlan | null = null;

    if (parsed.plan && Array.isArray(parsed.plan.selected)) {
      const seen = new Set<string>();
      const verifiedItems: AICleanupItem[] = [];

      for (const pick of parsed.plan.selected) {
        if (!pick?.id || (pick.kind !== "drive" && pick.kind !== "gmail")) {
          continue;
        }
        const key = `${pick.kind}:${pick.id}`;
        if (seen.has(key)) continue;
        const real = catalogByKey.get(key);
        if (!real) continue;

        seen.add(key);
        verifiedItems.push({
          id: real.id,
          kind: real.kind,
          label: real.label,
          detail: real.detail,
          size: real.size,
          risk: real.defaultRisk,
          reason:
            typeof pick.reason === "string" && pick.reason.trim().length > 0
              ? pick.reason.trim().slice(0, 100)
              : "Selected by GhostSpace AI",
        });
      }

      if (verifiedItems.length > 0) {
        const estimatedBytes = verifiedItems.reduce((s, i) => s + i.size, 0);
        const hasReview = verifiedItems.some((i) => i.risk === "review");
        const hasLow = verifiedItems.some((i) => i.risk === "low");

        verifiedPlan = {
          title:
            typeof parsed.plan.title === "string" && parsed.plan.title.trim()
              ? parsed.plan.title.trim().slice(0, 80)
              : "AI Storage Cleanup Plan",
          summary:
            typeof parsed.plan.summary === "string" &&
            parsed.plan.summary.trim()
              ? parsed.plan.summary.trim().slice(0, 160)
              : `Moves ${verifiedItems.length} items (${formatSize(estimatedBytes)}) to 30-day Trash.`,
          riskLevel: hasReview ? "moderate" : hasLow ? "low" : "zero",
          estimatedBytes,
          items: verifiedItems,
        };
      }
    }

    return NextResponse.json({
      message:
        typeof parsed.message === "string" && parsed.message.trim()
          ? parsed.message.trim()
          : verifiedPlan
          ? `Prepared a cleanup plan to recover ${formatSize(verifiedPlan.estimatedBytes)}.`
          : "No cleanup items matched that request.",
      plan: verifiedPlan,
      remaining: rateLimit.remaining,
    });
  } catch (error) {
    console.error("[api/ghostspace-ai] Gemini error:", error);
    return NextResponse.json(
      { error: "Failed to generate cleanup plan. Please try again." },
      { status: 500 }
    );
  }
}
