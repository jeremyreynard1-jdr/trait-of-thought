import { Thought, ThoughtCategory, TaskSize, DayGroup } from "@/types/thought";

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createThought(
  rawText: string,
  source: Thought["source"] = "capture",
  audioUrl?: string,
  audioDuration?: number
): Thought {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    rawText,
    cleanedText: rawText,
    source,
    category: "uncategorized",
    taskSize: "quick",
    actions: [],
    suggestions: [],
    chatMessages: [],
    audioUrl,
    audioDuration,
    createdAt: now,
    updatedAt: now,
    synced: false,
    processedByAI: false,
  };
}

export function groupByDay(thoughts: Thought[]): DayGroup[] {
  const groups = new Map<string, Thought[]>();

  for (const thought of thoughts) {
    const date = new Date(thought.createdAt).toLocaleDateString("en-CA");
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date)!.push(thought);
  }

  const today = new Date().toLocaleDateString("en-CA");
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString("en-CA");

  return Array.from(groups.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, thoughts]) => ({
      date,
      label:
        date === today
          ? "Today"
          : date === yesterday
            ? "Yesterday"
            : formatDate(date),
      thoughts,
    }));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}:${s.toString().padStart(2, "0")}` : `0:${s.toString().padStart(2, "0")}`;
}

export const CATEGORY_COLORS: Record<ThoughtCategory, string> = {
  personal: "bg-warm-200 text-warm-800",
  work: "bg-clay-200 text-clay-800",
  idea: "bg-sage-200 text-sage-800",
  errand: "bg-warm-300 text-warm-900",
  meeting: "bg-clay-100 text-clay-700",
  reference: "bg-ink-200 text-ink-700",
  uncategorized: "bg-ink-100 text-ink-500",
};

export const CATEGORY_EMOJI: Record<ThoughtCategory, string> = {
  personal: "🧠",
  work: "💼",
  idea: "💡",
  errand: "🏃",
  meeting: "📅",
  reference: "📌",
  uncategorized: "✨",
};

export const TASK_SIZE_LABELS: Record<TaskSize, string> = {
  quick: "Quick task",
  medium: "Medium task",
  big: "Big project",
};

export const TASK_SIZE_COLORS: Record<TaskSize, string> = {
  quick: "text-sage-600",
  medium: "text-warm-600",
  big: "text-ember-500",
};
