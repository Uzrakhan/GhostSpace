"use client";

import { useState } from "react";

type Props = {
  promotionsSize: number;
  spamSize: number;
  duplicateSize: number;
  formatSize: (bytes: number) => string;
};

type Message = {
  role: "user" | "assistant";
  content: string
}

export default function AIStorageAdvisor({
  promotionsSize,
  spamSize,
  duplicateSize,
  formatSize,
}: Props) {

    const [plan, setPlan] = useState("")
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false)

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

  const generatePlan = async () => {
    try {
        setLoading(true);

        const response = await fetch(
        "/api/ai-storage-advisor",
        {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messages,
              question,
              promotionsSize,
              spamSize,
              duplicateSize,
              usedPercentage: 83,
            }),
        }
        );

        const data = await response.json();

        setPlan(data.plan);
    } catch (error) {
        console.error(error);
    } finally {
        setLoading(false);
    }
  };

  const askGhostSpace = async () => {
    setLoading(true);

    try {
        const res = await fetch("/api/ghostspace-ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                question,
                promotionsSize,
                spamSize,
                duplicateSize,
            }),
        });


        const data = await res.json();

        const userMessage: Message = {
          role: "user",
          content: question,
        };

        const assistantMessage: Message = {
          role: "assistant",
          content: data.plan
        }

        setMessages((prev) => [
          ...prev,
          userMessage,
          assistantMessage
        ])

        setQuestion("")
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] h-full">
      <div className="flex items-center gap-2 mb-6">
        <span>✨</span>
        <p className="gs-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600">
          AI Storage Advisor
        </p>
      </div>

      <h3 className="text-3xl font-semibold mb-1 text-white">
        {formatSize(totalSavings)}
      </h3>

      <p className="text-zinc-500 text-sm mb-6">
        Potential space recoverable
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
                <p className="text-xs text-zinc-600 mt-1">
                  Risk: {item.risk}
                </p>
              </div>

              <p className="text-sm font-semibold">
                {formatSize(item.size)}
              </p>
            </div>
          </div>
        ))}
      </div>

      

      {plan && (
        <div className="mt-6 border border-white/[0.05] rounded-lg p-4">
            <p className="text-sm whitespace-pre-wrap text-zinc-400">
                {plan}
            </p>
        </div>
      )}


    <div className="mt-6 pt-6 border-t border-white/[0.05]">
      <p className="text-xs uppercase tracking-[0.2em] text-zinc-600 mb-3">
        GhostSpace AI
      </p>

      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Why is my storage full?"
        className="
          w-full
          bg-black/20
          border
          border-white/10
          rounded-lg
          px-4
          py-3
          text-sm
          outline-none
        "
      />

      <div className="flex flex-wrap gap-2 mt-3">
        {[
          "Why is my storage full?",
          "What can I delete safely?",
          "How do I reach 60% usage?",
          "Which sender uses most space?"
        ].map((q) => (
          <button
            key={q}
            onClick={() => setQuestion(q)}
            className="
              text-xs
              px-3
              py-1
              rounded-full
              border
              border-white/10
              hover:bg-white/5
            "
          >
            {q}
          </button>
        ))}
      </div>

      <button
        onClick={askGhostSpace}
        disabled={loading || !question}
        className="
          mt-4
          w-full
          border
          border-white/10
          rounded-lg
          py-3
          text-sm
          hover:bg-white/5
        "
      >
        {loading ? "Thinking..." : "Ask GhostSpace AI"}
      </button>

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
            <p className="text-sm whitespace-pre-wrap">
              {msg.content}
            </p>
          </div>
        ))}
      </div>
    </div>
      
    </div>
  );
}