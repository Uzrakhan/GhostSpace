import { NextResponse, type NextRequest } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireGoogleAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/cache";
import { formatSize } from "@/lib/formatters";

const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_SEC = 60 * 10; // 20 questions per 10 minutes per user

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface SenderSnapshot {
  domain: string;
  count: number;
  totalSize: number;
}

interface FileSnapshot {
  name: string;
  size: number;
  mimeType: string;
}

function sanitizeMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is ChatMessage =>
        Boolean(m) &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    )
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, 1000),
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
      { error: "AI advisor is not configured on the server." },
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
    typeof body.question === "string" ? body.question.trim().slice(0, 800) : "";

  if (!question) {
    return NextResponse.json(
      { error: "Please enter a question." },
      { status: 400 }
    );
  }

  const messages = sanitizeMessages(body.messages);
  const usedPercentage =
    typeof body.usedPercentage === "number" ? body.usedPercentage : null;
  const totalUsed = typeof body.totalUsed === "number" ? body.totalUsed : 0;
  const totalLimit = typeof body.totalLimit === "number" ? body.totalLimit : 0;
  const driveSize = typeof body.driveSize === "number" ? body.driveSize : 0;
  const promotionsSize =
    typeof body.promotionsSize === "number" ? body.promotionsSize : 0;
  const spamSize = typeof body.spamSize === "number" ? body.spamSize : 0;
  const duplicateSize =
    typeof body.duplicateSize === "number" ? body.duplicateSize : 0;
  const heavyEmailSize =
    typeof body.heavyEmailSize === "number" ? body.heavyEmailSize : 0;

  const topSenders: SenderSnapshot[] = Array.isArray(body.topSenders)
    ? body.topSenders.slice(0, 8)
    : [];

  const largestFiles: FileSnapshot[] = Array.isArray(body.largestFiles)
    ? body.largestFiles.slice(0, 8)
    : [];

  const sendersContext =
    topSenders.length > 0
      ? topSenders
          .map(
            (s, i) =>
              `  ${i + 1}. ${s.domain} — ${formatSize(s.totalSize)} across ${s.count} emails`
          )
          .join("\n")
      : "  (No sender data loaded yet)";

  const filesContext =
    largestFiles.length > 0
      ? largestFiles
          .map(
            (f, i) =>
              `  ${i + 1}. ${f.name} (${f.mimeType}) — ${formatSize(f.size)}`
          )
          .join("\n")
      : "  (No Drive file data loaded yet)";

  const history = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  const prompt = `You are GhostSpace AI, a concise, practical Google storage optimization copilot.

Account Storage Snapshot:
- Total Used: ${totalLimit > 0 ? `${formatSize(totalUsed)} of ${formatSize(totalLimit)} (${usedPercentage ?? "Unknown"}%)` : "Unknown"}
- Google Drive Scanned: ${formatSize(driveSize)}
- Heavy Email Attachments: ${formatSize(heavyEmailSize)}
- Promotions (sampled): ${formatSize(promotionsSize)}
- Spam (sampled): ${formatSize(spamSize)}
- Duplicate Drive Waste: ${formatSize(duplicateSize)}

Top Email Senders by Storage:
${sendersContext}

Largest Google Drive Files:
${filesContext}

${history ? `Conversation History:\n${history}\n` : ""}
Current User Question:
${question}

Instructions:
- Answer directly using the real account numbers, senders, and filenames above.
- Prioritize highest-ROI, lowest-risk cleanup actions first.
- Keep responses concise (3-6 bullet points or short paragraphs max).
- Do not fabricate files or senders that are not in the snapshot.`;

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return NextResponse.json({
      plan: response.text || "I could not generate a recommendation right now.",
      remaining: rateLimit.remaining,
    });
  } catch (error) {
    console.error("[api/ghostspace-ai] Gemini error:", error);
    return NextResponse.json(
      { error: "Failed to generate storage advice. Please try again." },
      { status: 500 }
    );
  }
}
