export type ThoughtSource = "capture" | "voice" | "slack";

export type ThoughtCategory =
  | "personal"
  | "work"
  | "idea"
  | "errand"
  | "meeting"
  | "reference"
  | "uncategorized";

export type TaskSize = "quick" | "medium" | "big";

export type SuggestionType = "research" | "calendar" | "chat" | "action";

export interface Suggestion {
  id: string;
  type: SuggestionType;
  text: string;
  emoji: string;
  executed: boolean;
  result?: string;
}

export interface ThoughtAction {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

export interface ChatMessage {
  role: "assistant" | "user";
  content: string;
}

export interface Thought {
  id: string;
  rawText: string;
  cleanedText: string;
  source: ThoughtSource;
  category: ThoughtCategory;
  taskSize: TaskSize;
  actions: ThoughtAction[];
  suggestions: Suggestion[];
  chatMessages: ChatMessage[];
  audioUrl?: string;
  audioDuration?: number;
  createdAt: string;
  updatedAt: string;
  synced: boolean;
  processedByAI: boolean;
}

export interface DayGroup {
  date: string;
  label: string;
  thoughts: Thought[];
}
