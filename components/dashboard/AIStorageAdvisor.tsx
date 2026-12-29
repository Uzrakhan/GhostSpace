"use client";

import { useState } from "react";
import { generateDemoAiResponse } from "@/lib/demo-data";
import type { DriveFileItem } from "@/lib/types";

type SenderContext = {
  domain: string;
  count: number;
  totalSize: number;
};

type Props = {
  usedPercentage: number;
  totalUsed: number;
  totalLimit: number;
  driveSize: number;
  heavyEmailSize: number;
  promotionsSize: number;
  spamSize: number;
  duplicateSize: number;
  topSenders: SenderContext[];
  largestFiles: DriveFileItem[];
  formatSize: (bytes: number) => string;
  isDemo?: boolean;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function AIStorageAdvisor({
  usedPercentage,
  totalUsed,
  totalLimit,
  driveSize,
  heavyEmailSize,
  promotionsSize,
  spamSize,
  duplicateSize,
  topSenders,
  largestFiles,
  formatSize,
  isDemo = false,
}: Props) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recommendations = [
    {
      title: "Delete Promotions",
      size: promotionsSize,
      risk: "Low",
    },
    {
      title: "Remove Duplicates",
      size: duplicateSize,
      risk: "Low",
    },
    {
      title: "Empty Spam",
      size: spamSize,
      risk: "Very Low",
    },
  ]
    .filter((r) => r.size > 0)
    .sort((a, b) => b.size - a.size);

  const totalSavings = recommendations.reduce(
    (sum, item) => sum + item.size,
    0
  );

  const askGhostSpace = async (overrideQuestion?: string) => {
    const promptText = (overrideQuestion ?? question).trim();
    if (!promptText || loading) return;

    setLoading(true);
    setError(null);

    try {
      if (isDemo) {
        await new Promise((r) => setTimeout(r, 350));
        const reply = generateDemoAiResponse(promptText, {
          usedPercentage,
          totalUsed,
          totalLimit,
          driveSize,
          heavyEmailSize,
          promotionsSize,
          spamSize,
          duplicateSize,
          topSenders,
          largestFiles,
          formatSize,
        });
        setMessages((prev) => [
          ...prev,
          { role: "user", content: promptText },
          { role: "assistant", content: reply },
        ]);
        setQuestion("");
        return;
      }

      const res = await fetch("/api/ghostspace-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: promptText,
          messages,
          usedPercentage,
          totalUsed,
          totalLimit,
          driveSize,
          heavyEmailSize,
          promotionsSize,
          spamSize,
          duplicateSize,
          topSenders: topSenders.slice(0, 8),
          largestFiles: largestFiles.slice(0, 8).map((f) => ({
            name: f.name,
            size: f.size,
            mimeType: f.mimeType,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate advice");
      }

      const userMessage: Message = {
        role: "user",
        content: promptText,
      };

      const assistantMessage: Message = {
        role: "assistant",
        content: data.plan || "No recommendation returned.",
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setQuestion("");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to contact GhostSpace AI";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <span>✨</span>
        <p className="gs-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
          AI Storage Advisor
        </p>
      </div>

      <h3 className="text-3xl font-semibold mb-1 text-white">
        {formatSize(totalSavings)}
      </h3>

      <p className="text-zinc-500 text-sm mb-6">
        Potential quick-win space recoverable
      </p>

      <div className="space-y-3">
        {recommendations.map((item, i) => (
          <div
            key={i}
            className="border border-white/[0.05] rounded-lg p-4 bg-white/[0.01]"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-zinc-400 mt-1">Risk: {item.risk}</p>
              </div>

              <p className="text-sm font-semibold">{formatSize(item.size)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-white/[0.05]">
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400 mb-3">
          GhostSpace AI
        </p>

        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              askGhostSpace();
            }
          }}
          placeholder="Why is my storage full?"
          className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-sm outline-none focus:border-white/25 transition"
        />

        <div className="flex flex-wrap gap-2 mt-3">
          {[
            "Why is my storage full?",
            "What can I delete safely?",
            "How do I reach 60% usage?",
            "Which sender uses most space?",
          ].map((q) => (
            <button
              key={q}
              onClick={() => askGhostSpace(q)}
              disabled={loading}
              className="text-xs px-3 py-1 rounded-full border border-white/10 hover:bg-white/5 disabled:opacity-50 transition"
            >
              {q}
            </button>
          ))}
        </div>

        <button
          onClick={() => askGhostSpace()}
          disabled={loading || !question.trim()}
          className="mt-4 w-full border border-white/10 rounded-lg py-3 text-sm hover:bg-white/5 disabled:opacity-40 transition"
        >
          {loading ? "Analyzing..." : "Ask GhostSpace AI"}
        </button>

        {error && (
          <p className="gs-mono text-[11px] text-red-400 mt-3">{error}</p>
        )}

        {messages.length > 0 && (
          <div className="mt-4 space-y-3 max-h-[350px] overflow-y-auto">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={
                  msg.role === "user"
                    ? "ml-auto max-w-[85%] rounded-lg p-3 bg-white/10"
                    : "mr-auto max-w-[85%] rounded-lg p-3 border border-white/10"
                }
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
