"use client";

import { Thought } from "@/types/thought";
import { groupByDay } from "@/lib/utils";
import { ThoughtCard } from "./ThoughtCard";

interface DayStreamProps {
  thoughts: Thought[];
  onToggleAction: (thoughtId: string, actionId: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (thought: Thought) => void;
  newestId?: string;
}

export function DayStream({
  thoughts,
  onToggleAction,
  onDelete,
  onUpdate,
  newestId,
}: DayStreamProps) {
  const groups = groupByDay(thoughts);

  if (thoughts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in">
        <div className="text-5xl mb-4">🌿</div>
        <h2 className="font-display text-2xl font-medium text-ink-700 mb-2">
          A quiet mind
        </h2>
        <p className="text-ink-400 max-w-sm leading-relaxed">
          Capture your first thought below. Type it, say it — however it comes
          to you. It&apos;ll land here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.date}>
          <h3 className="sticky top-16 z-10 mb-3 font-display text-lg font-medium text-ink-600 bg-warm-50/90 backdrop-blur-sm py-2">
            {group.label}
          </h3>
          <div className="space-y-3">
            {group.thoughts.map((thought) => (
              <ThoughtCard
                key={thought.id}
                thought={thought}
                onToggleAction={onToggleAction}
                onDelete={onDelete}
                onUpdate={onUpdate}
                isNew={thought.id === newestId}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
