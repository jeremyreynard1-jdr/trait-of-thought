"use client";

import { useState, useEffect, useCallback } from "react";
import { Thought } from "@/types/thought";
import {
  getAllThoughts,
  saveThought,
  deleteThought as dbDeleteThought,
  updateThoughtAction as dbUpdateAction,
} from "@/lib/db";
import { createThought } from "@/lib/utils";

export function useThoughts() {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await getAllThoughts();
    setThoughts(all);
  }, []);

  useEffect(() => {
    refresh().then(() => setLoading(false));
  }, [refresh]);

  const addThought = useCallback(
    async (
      rawText: string,
      source: Thought["source"] = "capture",
      audioUrl?: string,
      audioDuration?: number
    ) => {
      const thought = createThought(rawText, source, audioUrl, audioDuration);
      await saveThought(thought);

      // Optimistic update — add to top
      setThoughts((prev) => [thought, ...prev]);

      // Process with AI in background
      processWithAI(thought).then(async (processed) => {
        if (processed) {
          await saveThought(processed);
          setThoughts((prev) =>
            prev.map((t) => (t.id === processed.id ? processed : t))
          );
        }
      });

      return thought;
    },
    []
  );

  const deleteThought = useCallback(async (id: string) => {
    await dbDeleteThought(id);
    setThoughts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleAction = useCallback(
    async (thoughtId: string, actionId: string, completed: boolean) => {
      await dbUpdateAction(thoughtId, actionId, completed);
      setThoughts((prev) =>
        prev.map((t) =>
          t.id === thoughtId
            ? {
                ...t,
                actions: t.actions.map((a) =>
                  a.id === actionId ? { ...a, completed } : a
                ),
              }
            : t
        )
      );
    },
    []
  );

  const updateThought = useCallback(async (updated: Thought) => {
    updated.updatedAt = new Date().toISOString();
    await saveThought(updated);
    setThoughts((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  }, []);

  return {
    thoughts,
    loading,
    addThought,
    deleteThought,
    toggleAction,
    updateThought,
    refresh,
  };
}

async function processWithAI(thought: Thought): Promise<Thought | null> {
  try {
    const res = await fetch("/api/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: thought.rawText, id: thought.id }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    return {
      ...thought,
      cleanedText: data.cleanedText || thought.rawText,
      category: data.category || "uncategorized",
      taskSize: data.taskSize || "quick",
      actions: data.actions || [],
      suggestions: data.suggestions || [],
      processedByAI: true,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
