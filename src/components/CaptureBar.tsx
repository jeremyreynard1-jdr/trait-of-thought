"use client";

import { useState, useRef, useEffect } from "react";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";
import { formatDuration } from "@/lib/utils";

interface CaptureBarProps {
  onCapture: (
    text: string,
    source: "capture" | "voice",
    audioUrl?: string,
    audioDuration?: number
  ) => void;
}

export function CaptureBar({ onCapture }: CaptureBarProps) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [justCaptured, setJustCaptured] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const [elapsed, setElapsed] = useState(0);

  const voice = useVoiceCapture();

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = inputRef.current.scrollHeight + "px";
    }
  }, [text]);

  // Timer for recording
  useEffect(() => {
    if (voice.isRecording) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [voice.isRecording]);

  const handleTextSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    onCapture(trimmed, "capture");
    setText("");
    triggerCapturedAnimation();

    // Refocus
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleTextSubmit();
    }
  };

  const handleVoiceToggle = async () => {
    if (voice.isRecording) {
      voice.stopRecording();
      // Wait a tick for transcript to finalize
      setTimeout(() => {
        const finalText = voice.transcript;
        if (finalText.trim()) {
          const audioUrl = voice.audioBlob
            ? URL.createObjectURL(voice.audioBlob)
            : undefined;
          onCapture(finalText, "voice", audioUrl, voice.audioDuration);
          triggerCapturedAnimation();
        }
        voice.reset();
        setMode("text");
        setElapsed(0);
      }, 300);
    } else {
      setMode("voice");
      await voice.startRecording();
    }
  };

  const triggerCapturedAnimation = () => {
    setJustCaptured(true);
    setTimeout(() => setJustCaptured(false), 600);
  };

  return (
    <div
      className={`
        sticky bottom-0 z-50 w-full px-4 pb-[env(safe-area-inset-bottom,16px)] pt-3
        bg-gradient-to-t from-warm-50 via-warm-50/95 to-warm-50/0
      `}
    >
      <div
        className={`
          relative mx-auto max-w-2xl rounded-2xl border-2 bg-white shadow-lg
          transition-all duration-300
          ${justCaptured ? "border-sage-400 shadow-sage-200/50" : "border-warm-200 shadow-warm-200/30"}
          ${voice.isRecording ? "border-ember-300 shadow-ember-200/40" : ""}
        `}
      >
        {/* Voice recording state */}
        {mode === "voice" && voice.isRecording && (
          <div className="flex items-center gap-3 px-4 pt-4 pb-2">
            <div className="animate-pulse-record h-3 w-3 rounded-full bg-ember-500" />
            <span className="font-mono text-sm text-ember-600">
              {formatDuration(elapsed)}
            </span>
            <div className="flex-1 min-h-[24px] text-sm text-ink-500 italic">
              {voice.transcript || "Listening..."}
            </div>
          </div>
        )}

        {/* Text input */}
        {mode === "text" && (
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What's on your mind?"
            rows={1}
            className="
              w-full resize-none bg-transparent px-4 pt-4 pb-2
              text-ink-800 placeholder:text-ink-300
              focus:outline-none text-[16px] leading-relaxed
              max-h-32 overflow-y-auto
            "
          />
        )}

        {/* Bottom bar with actions */}
        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          <div className="flex items-center gap-1">
            {/* Voice toggle */}
            <button
              onClick={handleVoiceToggle}
              className={`
                flex items-center justify-center rounded-xl p-2.5
                transition-all duration-200 active:scale-95
                ${
                  voice.isRecording
                    ? "bg-ember-100 text-ember-600 hover:bg-ember-200"
                    : "text-ink-400 hover:bg-warm-100 hover:text-ink-600"
                }
              `}
              aria-label={voice.isRecording ? "Stop recording" : "Start voice note"}
            >
              {voice.isRecording ? (
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 10v2a7 7 0 0 1-14 0v-2"
                  />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              )}
            </button>
          </div>

          {/* Send button */}
          {mode === "text" && (
            <button
              onClick={handleTextSubmit}
              disabled={!text.trim()}
              className={`
                flex items-center justify-center rounded-xl px-4 py-2
                text-sm font-medium transition-all duration-200 active:scale-95
                ${
                  text.trim()
                    ? "bg-ink-800 text-warm-50 hover:bg-ink-700 shadow-sm"
                    : "bg-ink-100 text-ink-300 cursor-not-allowed"
                }
              `}
            >
              Capture
            </button>
          )}

          {voice.error && (
            <span className="text-xs text-ember-500">{voice.error}</span>
          )}
        </div>
      </div>
    </div>
  );
}
