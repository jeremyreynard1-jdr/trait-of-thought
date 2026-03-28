import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export async function POST(req: NextRequest) {
  if (!ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  const { text, id } = await req.json();

  if (!text) {
    return NextResponse.json({ error: "No text provided" }, { status: 400 });
  }

  try {
    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: `You are a proactive personal assistant. Given a raw thought or voice note, organize it AND suggest smart next steps the user can take.

Today's date: ${today}

Raw thought: "${text}"

Respond with ONLY valid JSON:
{
  "cleanedText": "cleaned up version — keep it casual and natural, don't make it corporate",
  "category": "one of: personal, work, idea, errand, meeting, reference",
  "taskSize": "one of: quick (< 5 min), medium (5-30 min), big (30+ min or multi-step)",
  "actions": [
    {"text": "specific actionable task", "completed": false}
  ],
  "suggestions": [
    {"type": "research", "text": "short description of what to research", "emoji": "🔍"},
    {"type": "calendar", "text": "event title — include date/time if mentioned", "emoji": "📅"},
    {"type": "chat", "text": "a helpful follow-up question to help the user think through this", "emoji": "💬"}
  ]
}

Rules for suggestions:
- Generate 1-3 suggestions that would genuinely HELP the user take action
- "research" = offer to look something up (nearby businesses, how-to guides, pricing, comparisons)
- "calendar" = if there's ANY time reference (deadline, day of week, "next month"), suggest a calendar reminder
- "chat" = ask a smart follow-up question that helps clarify or plan ("Do you have a budget in mind?" / "Want me to draft an email for this?")
- Only include suggestion types that make sense. A random shower thought doesn't need a calendar event.
- Make suggestions feel helpful, not annoying. Like a smart friend, not a corporate assistant.

Rules for actions:
- Extract concrete, actionable tasks only
- If there's no clear task, return empty array
- Don't duplicate what's already in suggestions

Rules for taskSize:
- "quick" = simple lookup, quick text, one phone call
- "medium" = needs some research or multiple steps
- "big" = project-level, needs planning, has a deadline`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Anthropic API error:", err);
      return NextResponse.json(
        { error: "AI processing failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content = data.content[0]?.text;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Ensure unique IDs
    if (parsed.actions) {
      parsed.actions = parsed.actions.map(
        (a: { text: string; completed?: boolean }, i: number) => ({
          id: `${id}_action_${i}`,
          text: a.text,
          completed: a.completed ?? false,
        })
      );
    }

    if (parsed.suggestions) {
      parsed.suggestions = parsed.suggestions.map(
        (s: { type: string; text: string; emoji: string }, i: number) => ({
          id: `${id}_sug_${i}`,
          type: s.type,
          text: s.text,
          emoji: s.emoji,
          executed: false,
        })
      );
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Processing error:", error);
    return NextResponse.json(
      { error: "Failed to process thought" },
      { status: 500 }
    );
  }
}
