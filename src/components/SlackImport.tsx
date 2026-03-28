"use client";

import { useState } from "react";
import { Thought } from "@/types/thought";
import { saveThought } from "@/lib/db";

interface SlackImportProps {
  onImported: () => void;
}

export function SlackImport({ onImported }: SlackImportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const [importing, setImporting] = useState(false);
  const [count, setCount] = useState(0);

  const handleImport = async () => {
    if (!text.trim()) return;
    setImporting(true);

    // Parse pasted messages — one per line, or JSON array
    let messages: { text: string; ts: string }[] = [];

    try {
      // Try JSON first
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        messages = parsed;
      }
    } catch {
      // Fall back to line-by-line
      messages = text
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => ({
          text: line.trim(),
          ts: String(Date.now() / 1000),
        }));
    }

    // Save each as a thought
    let imported = 0;
    for (const msg of messages) {
      const thought: Thought = {
        id: `slack-${Date.now()}-${imported}`,
        rawText: msg.text,
        cleanedText: msg.text,
        source: "slack",
        category: "uncategorized",
        tags: [],
        actions: [],
        createdAt: msg.ts
          ? new Date(parseFloat(msg.ts) * 1000).toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        synced: false,
        processedByAI: false,
      };
      await saveThought(thought);
      imported++;
    }

    setCount(imported);
    setImporting(false);
    setText("");
    onImported();

    // Auto-close after a beat
    setTimeout(() => {
      setIsOpen(false);
      setCount(0);
    }, 2000);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-400 hover:bg-warm-100 hover:text-ink-600 transition-colors"
        title="Import from Slack"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.163 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.163 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.163 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.27a2.527 2.527 0 0 1-2.52-2.523 2.527 2.527 0 0 1 2.52-2.52h6.315A2.528 2.528 0 0 1 24 15.163a2.528 2.528 0 0 1-2.522 2.523h-6.315z" />
        </svg>
        Slack
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/30 backdrop-blur-sm animate-fade-in">
      <div className="mx-4 w-full max-w-lg rounded-2xl border border-warm-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-medium text-ink-800">
            Import from Slack
          </h3>
          <button
            onClick={() => {
              setIsOpen(false);
              setText("");
            }}
            className="text-ink-400 hover:text-ink-600"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <p className="text-sm text-ink-500 mb-3">
          Paste your Slack messages below (one per line). These will be imported
          as thoughts and processed by AI.
        </p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Remember to book flights\nLook into that API thing Jake mentioned\nCall mom about Sunday dinner"}
          rows={6}
          className="w-full rounded-xl border border-warm-200 bg-warm-50 p-3 text-sm text-ink-800 placeholder:text-ink-300 focus:outline-none focus:border-warm-400 resize-none"
        />

        <div className="mt-4 flex items-center justify-between">
          {count > 0 ? (
            <span className="text-sm text-sage-600 font-medium">
              Imported {count} thought{count !== 1 ? "s" : ""}!
            </span>
          ) : (
            <span className="text-xs text-ink-400">
              Tip: Copy messages from your Slack DM with yourself
            </span>
          )}

          <button
            onClick={handleImport}
            disabled={!text.trim() || importing}
            className={`
              rounded-xl px-4 py-2 text-sm font-medium transition-all
              ${
                text.trim() && !importing
                  ? "bg-ink-800 text-warm-50 hover:bg-ink-700"
                  : "bg-ink-100 text-ink-300 cursor-not-allowed"
              }
            `}
          >
            {importing ? "Importing..." : "Import"}
          </button>
        </div>
      </div>
    </div>
  );
}
