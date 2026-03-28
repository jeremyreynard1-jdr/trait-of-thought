"use client";

import { Thought } from "@/types/thought";

interface ActionsViewProps {
  thoughts: Thought[];
  onToggleAction: (thoughtId: string, actionId: string, completed: boolean) => void;
}

export function ActionsView({ thoughts, onToggleAction }: ActionsViewProps) {
  // Collect all actions across thoughts
  const allActions = thoughts.flatMap((t) =>
    t.actions.map((a) => ({
      ...a,
      thoughtId: t.id,
      thoughtText: t.cleanedText || t.rawText,
      createdAt: t.createdAt,
    }))
  );

  const pending = allActions.filter((a) => !a.completed);
  const completed = allActions.filter((a) => a.completed);

  if (allActions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="font-display text-2xl font-medium text-ink-700 mb-2">
          No actions yet
        </h2>
        <p className="text-ink-400 max-w-sm leading-relaxed">
          When you capture thoughts with tasks in them, they&apos;ll show up here
          automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending */}
      {pending.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-medium text-ink-600 mb-3">
            To do
            <span className="ml-2 text-sm font-sans text-ink-400">
              {pending.length}
            </span>
          </h3>
          <div className="space-y-2">
            {pending.map((action) => (
              <label
                key={`${action.thoughtId}-${action.id}`}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-warm-200/60 bg-white p-4 hover:shadow-md transition-all"
              >
                <div className="relative mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={false}
                    onChange={() =>
                      onToggleAction(action.thoughtId, action.id, true)
                    }
                    className="peer sr-only"
                  />
                  <div className="h-5 w-5 rounded-lg border-2 border-ink-300 peer-checked:border-sage-500 peer-checked:bg-sage-500 transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] text-ink-800">{action.text}</p>
                  <p className="mt-1 text-xs text-ink-400 truncate">
                    from: {action.thoughtText}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-medium text-ink-400 mb-3">
            Done
            <span className="ml-2 text-sm font-sans">
              {completed.length}
            </span>
          </h3>
          <div className="space-y-2">
            {completed.map((action) => (
              <label
                key={`${action.thoughtId}-${action.id}`}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-warm-100 bg-warm-50/50 p-4 transition-all"
              >
                <div className="relative mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={true}
                    onChange={() =>
                      onToggleAction(action.thoughtId, action.id, false)
                    }
                    className="peer sr-only"
                  />
                  <div className="h-5 w-5 rounded-lg border-2 border-sage-400 bg-sage-500 flex items-center justify-center">
                    <svg
                      className="h-3 w-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                </div>
                <span className="text-[15px] text-ink-400 line-through">
                  {action.text}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
