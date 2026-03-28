export type ThoughtSource = "capture" | "voice" | "slack";

export type ThoughtCategory =
  | "personal"
  | "work"
  | "idea"
  | "errand"
  | "meeting"
  | "reference"
  | "uncategorized";

export interface ThoughtAction {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

export interface Thought {
  id: string;
  rawText: string;
  cleanedText: string;
  source: ThoughtSource;
  category: ThoughtCategory;
  tags: string[];
  actions: ThoughtAction[];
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
