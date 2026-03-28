"use client";

import { useState } from "react";
import { Thought } from "@/types/thought";
import { formatTime, CATEGORY_COLORS, CATEGORY_EMOJI } from "@/lib/utils";

interface ThoughtCardProps {
  thought: Thought;
  onToggleAction: (thoughtId: string, actionId: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  isNew?: boolean;
}

export function ThoughtCard({
  thought,
  onToggleAction,
  onDelete,
  isNew,
}: ThoughtCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = () => {
    if (!thought.audioUrl) return;
    const audio = new Audio(thought.audioUrl);
    audio.onended = () => setIsPlaying(false);
    audio.play();
    setIsPlaying(true);
  };

  return (
    <div
      className={`
        group relative rounded-xl border border-warm-200/60 bg-white p-4
        transition-all duration-200 hover:shadow-md hover:border-warm-300/60
        ${isNew ? "animate-thought-land" : ""}
      `}
    >
      {/* Header: time + source + category */}
      <div className="mb-2 flex items-center gap-2 text-xs">
        <span className="text-ink-400">{formatTime(thought.createdAt)}</span>

        {thought.source === "voice" && (
          <span className="flex items-center gap-1 text-ink-400">
            <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z" />
            </svg>
            voice
          </span>
        )}

        {thought.source === "slack" && (
          <span className="flex items-center gap-1 text-ink-400">
            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" />
            </svg>
            slack
          </span>
        )}

        {thought.processedByAI && thought.category !== "uncategorized" && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${CATEGORY_COLORS[thought.category]}`}
          >
            {CATEGORY_EMOJI[thought.category]} {thought.category}
          </span>
        )}

        {/* Tags */}
        {thought.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-warm-100 px-2 py-0.5 text-[10px] text-ink-500"
          >
            #{tag}
          </span>
        ))}

        {/* Menu */}
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-ink-300 hover:text-ink-500 p-1"
        >
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="12" cy="19" r="1.5" />
          </svg>
        </button>

        {showMenu && (
          <div className="absolute right-2 top-8 z-10 rounded-lg border border-warm-200 bg-white py-1 shadow-lg animate-fade-in">
            <button
              onClick={() => {
                onDelete(thought.id);
                setShowMenu(false);
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-ember-600 hover:bg-ember-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Main content */}
      <p className="text-[15px] leading-relaxed text-ink-800 whitespace-pre-wrap">
        {thought.processedByAI ? thought.cleanedText : thought.rawText}
      </p>

      {/* Audio playback */}
      {thought.audioUrl && (
        <button
          onClick={playAudio}
          className="mt-2 flex items-center gap-2 rounded-lg bg-warm-100 px-3 py-1.5 text-xs text-ink-500 hover:bg-warm-200 transition-colors"
        >
          {isPlaying ? (
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
          Play audio
        </button>
      )}

      {/* Actions */}
      {thought.actions.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {thought.actions.map((action) => (
            <label
              key={action.id}
              className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-warm-50 transition-colors"
            >
              <div className="relative mt-0.5">
                <input
                  type="checkbox"
                  checked={action.completed}
                  onChange={(e) =>
                    onToggleAction(thought.id, action.id, e.target.checked)
                  }
                  className="peer sr-only"
                />
                <div className="h-4.5 w-4.5 rounded-md border-2 border-ink-300 peer-checked:border-sage-500 peer-checked:bg-sage-500 transition-colors flex items-center justify-center">
                  <svg
                    className="h-3 w-3 text-white opacity-0 peer-checked:opacity-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    viewBox="0 0 24 24"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </div>
              <span
                className={`text-sm leading-snug ${
                  action.completed
                    ? "line-through text-ink-400"
                    : "text-ink-700"
                }`}
              >
                {action.text}
              </span>
            </label>
          ))}
        </div>
      )}

      {/* Processing indicator */}
      {!thought.processedByAI && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-300">
          <div className="h-1.5 w-1.5 rounded-full bg-warm-400 animate-pulse" />
          Processing...
        </div>
      )}
    </div>
  );
}
