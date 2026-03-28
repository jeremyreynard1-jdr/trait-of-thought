"use client";

import { useState, useCallback, useRef } from "react";
import { useThoughts } from "@/hooks/useThoughts";
import { CaptureBar } from "@/components/CaptureBar";
import { DayStream } from "@/components/DayStream";
import { ActionsView } from "@/components/ActionsView";
import { SearchBar } from "@/components/SearchBar";
import { SlackImport } from "@/components/SlackImport";
import { searchThoughts } from "@/lib/db";
import { Thought } from "@/types/thought";

type Tab = "stream" | "actions";

export default function Home() {
  const { thoughts, loading, addThought, deleteThought, toggleAction, refresh } =
    useThoughts();
  const [tab, setTab] = useState<Tab>("stream");
  const [searchResults, setSearchResults] = useState<Thought[] | null>(null);
  const [newestId, setNewestId] = useState<string>();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleCapture = useCallback(
    async (
      text: string,
      source: "capture" | "voice",
      audioUrl?: string,
      audioDuration?: number
    ) => {
      const thought = await addThought(text, source, audioUrl, audioDuration);
      setNewestId(thought.id);
      setTab("stream");
      setSearchResults(null);

      // Scroll to top to show new thought
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    },
    [addThought]
  );

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    const results = await searchThoughts(query);
    setSearchResults(results);
  }, []);

  const displayedThoughts = searchResults ?? thoughts;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-warm-50/90 backdrop-blur-sm border-b border-warm-200/40">
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-3">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-display text-xl font-semibold text-ink-800 tracking-tight">
              Trait of Thought
            </h1>
            <div className="flex items-center gap-2">
              <SlackImport onImported={refresh} />
              <span className="text-xs text-ink-400 font-medium">
                {thoughts.length} thought{thoughts.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          <SearchBar onSearch={handleSearch} />

          {/* Tabs */}
          <div className="mt-3 flex gap-1 rounded-lg bg-warm-100 p-1">
            <button
              onClick={() => {
                setTab("stream");
                setSearchResults(null);
              }}
              className={`
                flex-1 rounded-md py-1.5 text-sm font-medium transition-all
                ${
                  tab === "stream"
                    ? "bg-white text-ink-800 shadow-sm"
                    : "text-ink-400 hover:text-ink-600"
                }
              `}
            >
              Stream
            </button>
            <button
              onClick={() => {
                setTab("actions");
                setSearchResults(null);
              }}
              className={`
                flex-1 rounded-md py-1.5 text-sm font-medium transition-all relative
                ${
                  tab === "actions"
                    ? "bg-white text-ink-800 shadow-sm"
                    : "text-ink-400 hover:text-ink-600"
                }
              `}
            >
              Actions
              {thoughts.some((t) =>
                t.actions.some((a) => !a.completed)
              ) && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-warm-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-4 py-6 pb-32">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-warm-300 border-t-warm-600" />
            </div>
          ) : tab === "stream" ? (
            <DayStream
              thoughts={displayedThoughts}
              onToggleAction={toggleAction}
              onDelete={deleteThought}
              newestId={newestId}
            />
          ) : (
            <ActionsView
              thoughts={displayedThoughts}
              onToggleAction={toggleAction}
            />
          )}
        </div>
      </main>

      {/* Capture bar — always at bottom */}
      <CaptureBar onCapture={handleCapture} />
    </div>
  );
}
