"use client";

import { Bot, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const quickPrompts = [
  "Summarize the latest setup in simple words.",
  "What are the main risks here?",
  "Give me a quick bullish vs bearish view.",
  "Do you lean buy, hold, or reduce and why?"
];

export function QuickPromptPanel({ symbol }: { symbol?: string }) {
  const [prompt, setPrompt] = useState(quickPrompts[0]);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (mode: "quick-answer" | "trade-suggestion") => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          symbol,
          mode
        })
      });

      const data = await response.json();
      setAnswer(data.answer ?? data.error ?? "No response received.");
    } catch {
      setAnswer("Unable to reach the AI service right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="flex items-center gap-3">
        <Bot className="h-5 w-5 text-emerald-300" />
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">AI quick prompts</p>
          <h2 className="text-xl font-semibold text-white">Realtime semantic thinking</h2>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {quickPrompts.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setPrompt(item)}
            className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/[0.07]"
          >
            {item}
          </button>
        ))}
      </div>
      <textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        className="mt-5 min-h-[120px] w-full rounded-[24px] border border-white/10 bg-white/[0.03] p-4 text-sm text-white outline-none placeholder:text-zinc-500"
        placeholder="Ask for a quick AI read on this stock..."
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => void submit("quick-answer")} disabled={loading}>
          <Sparkles className="mr-2 h-4 w-4" />
          Quick Answer
        </Button>
        <Button variant="secondary" onClick={() => void submit("trade-suggestion")} disabled={loading}>
          Buy / Sell Suggestion
        </Button>
      </div>
      <div className="mt-5 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">AI output</p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
          {loading ? "Thinking..." : answer || "Responses will appear here."}
        </p>
      </div>
    </Card>
  );
}
