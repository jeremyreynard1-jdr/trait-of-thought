"use client";

import { useState, useRef } from "react";
import { Thought, Suggestion, ChatMessage } from "@/types/thought";
import {
  formatTime,
  CATEGORY_COLORS,
  CATEGORY_EMOJI,
  TASK_SIZE_LABELS,
  TASK_SIZE_COLORS,
} from "@/lib/utils";

interface ThoughtCardProps {
  thought: Thought;
  onToggleAction: (thoughtId: string, actionId: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (thought: Thought) => void;
  isNew?: boolean;
}

export function ThoughtCard({
  thought,
  onToggleAction,
  onDelete,
  onUpdate,
  isNew,
}: ThoughtCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [loadingSuggestion, setLoadingSuggestion] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const playAudio = () => {
    if (!thought.audioUrl) return;
    const audio = new Audio(thought.audioUrl);
    audio.onended = () => setIsPlaying(false);
    audio.play();
    setIsPlaying(true);
  };

  const handleSuggestion = async (suggestion: Suggestion) => {
    if (suggestion.executed) return;
    setLoadingSuggestion(suggestion.id);

    try {
      if (suggestion.type === "research") {
        const res = await fetch("/api/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: suggestion.text,
            thoughtText: thought.rawText,
          }),
        });
        const data = await res.json();
        if (data.result) {
          const updated = {
            ...thought,
            suggestions: thought.suggestions.map((s) =>
              s.id === suggestion.id
                ? { ...s, executed: true, result: data.result }
                : s
            ),
          };
          onUpdate(updated);
        }
      } else if (suggestion.type === "calendar") {
        const res = await fetch("/api/calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            suggestionText: suggestion.text,
            thoughtText: thought.rawText,
          }),
        });
        const data = await res.json();
        if (data.calendarUrl) {
          window.open(data.calendarUrl, "_blank");
          const updated = {
            ...thought,
            suggestions: thought.suggestions.map((s) =>
              s.id === suggestion.id
                ? { ...s, executed: true, result: data.message }
                : s
            ),
          };
          onUpdate(updated);
        }
      } else if (suggestion.type === "chat") {
        // Open chat with the suggestion as context
        setChatOpen(true);
        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: suggestion.text,
        };
        const updated = {
          ...thought,
          chatMessages: [...thought.chatMessages, assistantMsg],
          suggestions: thought.suggestions.map((s) =>
            s.id === suggestion.id ? { ...s, executed: true } : s
          ),
        };
        onUpdate(updated);
      } else if (suggestion.type === "action") {
        const updated = {
          ...thought,
          suggestions: thought.suggestions.map((s) =>
            s.id === suggestion.id ? { ...s, executed: true } : s
          ),
        };
        onUpdate(updated);
      }
    } catch (err) {
      console.error("Suggestion error:", err);
    } finally {
      setLoadingSuggestion(null);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg: ChatMessage = { role: "user", content: chatInput.trim() };
    const updatedMessages = [...thought.chatMessages, userMsg];

    // Optimistic update
    onUpdate({ ...thought, chatMessages: updatedMessages });
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          thoughtText: thought.rawText,
          messages: updatedMessages,
        }),
      });
      const data = await res.json();
      if (data.reply) {
        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: data.reply,
        };
        onUpdate({
          ...thought,
          chatMessages: [...updatedMessages, assistantMsg],
        });
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setChatLoading(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  return (
    <div
      className={`
        group relative rounded-xl border border-warm-200/60 bg-white
        transition-all duration-200 hover:shadow-md hover:border-warm-300/60
        ${isNew ? "animate-thought-land" : ""}
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-3 text-xs">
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

        {thought.processedByAI && thought.taskSize && thought.taskSize !== "quick" && (
          <span className={`text-[10px] font-medium ${TASK_SIZE_COLORS[thought.taskSize]}`}>
            {TASK_SIZE_LABELS[thought.taskSize]}
          </span>
        )}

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
      <p className="px-4 pt-2 text-[15px] leading-relaxed text-ink-800 whitespace-pre-wrap">
        {thought.processedByAI ? thought.cleanedText : thought.rawText}
      </p>

      {/* Audio playback */}
      {thought.audioUrl && (
        <button
          onClick={playAudio}
          className="mx-4 mt-2 flex items-center gap-2 rounded-lg bg-warm-100 px-3 py-1.5 text-xs text-ink-500 hover:bg-warm-200 transition-colors"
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

      {/* Actions (to-dos) */}
      {thought.actions.length > 0 && (
        <div className="mx-4 mt-3 space-y-1">
          {thought.actions.map((action) => (
            <label
              key={action.id}
              className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-warm-50 transition-colors"
            >
              <div className="relative mt-0.5 flex items-center">
                <input
                  type="checkbox"
                  checked={action.completed}
                  onChange={(e) =>
                    onToggleAction(thought.id, action.id, e.target.checked)
                  }
                  className="h-4 w-4 rounded border-ink-300 text-sage-500 focus:ring-sage-400"
                />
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

      {/* Smart Suggestions */}
      {thought.suggestions.length > 0 && (
        <div className="mx-4 mt-3 space-y-1.5">
          {thought.suggestions.map((suggestion) => (
            <div key={suggestion.id}>
              <button
                onClick={() => handleSuggestion(suggestion)}
                disabled={loadingSuggestion === suggestion.id}
                className={`
                  flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm
                  transition-all duration-200
                  ${
                    suggestion.executed
                      ? "bg-warm-50 text-ink-400"
                      : "bg-warm-100/70 text-ink-700 hover:bg-warm-200/70 hover:shadow-sm active:scale-[0.99]"
                  }
                `}
              >
                <span className="text-base shrink-0">
                  {loadingSuggestion === suggestion.id ? (
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-warm-300 border-t-warm-600" />
                  ) : suggestion.executed ? (
                    "✓"
                  ) : (
                    suggestion.emoji
                  )}
                </span>
                <span className={suggestion.executed ? "line-through" : ""}>
                  {suggestion.text}
                </span>
              </button>

              {/* Research result inline */}
              {suggestion.executed && suggestion.result && suggestion.type === "research" && (
                <div className="mt-1.5 ml-2 rounded-lg border border-warm-200/60 bg-warm-50/50 p-3 text-xs text-ink-600 leading-relaxed whitespace-pre-wrap animate-fade-in">
                  {suggestion.result}
                </div>
              )}

              {/* Calendar confirmation */}
              {suggestion.executed && suggestion.result && suggestion.type === "calendar" && (
                <div className="mt-1.5 ml-2 rounded-lg bg-sage-50 px-3 py-2 text-xs text-sage-700 animate-fade-in">
                  ✓ {suggestion.result}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Mini Chat */}
      {thought.chatMessages.length > 0 && (
        <div className="mx-4 mt-3">
          {!chatOpen ? (
            <button
              onClick={() => setChatOpen(true)}
              className="text-xs text-ink-400 hover:text-ink-600 transition-colors"
            >
              💬 {thought.chatMessages.length} message{thought.chatMessages.length !== 1 ? "s" : ""} — tap to expand
            </button>
          ) : (
            <div className="rounded-lg border border-warm-200/60 bg-warm-50/30 overflow-hidden animate-fade-in">
              <div className="max-h-48 overflow-y-auto p-3 space-y-2">
                {thought.chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`text-xs leading-relaxed ${
                      msg.role === "assistant"
                        ? "text-ink-600"
                        : "text-ink-800 font-medium"
                    }`}
                  >
                    <span className="text-ink-400 mr-1">
                      {msg.role === "assistant" ? "💬" : "you:"}
                    </span>
                    {msg.content}
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-1 text-xs text-ink-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-warm-400 animate-pulse" />
                    Thinking...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div className="flex border-t border-warm-200/60">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleChatSend()}
                  placeholder="Reply..."
                  className="flex-1 bg-transparent px-3 py-2 text-xs text-ink-800 placeholder:text-ink-300 focus:outline-none"
                />
                <button
                  onClick={handleChatSend}
                  disabled={!chatInput.trim() || chatLoading}
                  className="px-3 text-xs font-medium text-ink-400 hover:text-ink-700 disabled:opacity-30"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chat trigger when no messages yet */}
      {thought.chatMessages.length === 0 && thought.processedByAI && !chatOpen && (
        <button
          onClick={() => {
            setChatOpen(true);
            // Start a chat
            handleChatSend();
          }}
          className="hidden"
        />
      )}

      {/* Open chat standalone */}
      {chatOpen && thought.chatMessages.length === 0 && (
        <div className="mx-4 mt-3 rounded-lg border border-warm-200/60 bg-warm-50/30 overflow-hidden animate-fade-in">
          <div className="flex border-warm-200/60">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleChatSend()}
              placeholder="Ask about this thought..."
              className="flex-1 bg-transparent px-3 py-2 text-xs text-ink-800 placeholder:text-ink-300 focus:outline-none"
            />
            <button
              onClick={handleChatSend}
              disabled={!chatInput.trim() || chatLoading}
              className="px-3 text-xs font-medium text-ink-400 hover:text-ink-700 disabled:opacity-30"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* Processing indicator */}
      {!thought.processedByAI && (
        <div className="px-4 mt-2 flex items-center gap-1.5 text-xs text-ink-300">
          <div className="h-1.5 w-1.5 rounded-full bg-warm-400 animate-pulse" />
          Processing...
        </div>
      )}

      {/* Bottom padding */}
      <div className="h-3" />
    </div>
  );
}
