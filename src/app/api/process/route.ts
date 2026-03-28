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
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 512,
        messages: [
          {
            role: "user",
            content: `You are a thought organizer. Given a raw thought or voice note transcript, extract structured data.

Raw thought: "${text}"

Respond with ONLY valid JSON, no other text:
{
  "cleanedText": "the thought cleaned up with proper grammar/punctuation, but keep it casual and natural — don't make it sound corporate",
  "category": "one of: personal, work, idea, errand, meeting, reference",
  "tags": ["1-3 short relevant tags"],
  "actions": [{"id": "action_1", "text": "actionable task extracted from the thought", "completed": false}]
}

Rules:
- If there's no clear action, return empty actions array
- Keep cleanedText close to the original voice — don't over-formalize
- Tags should be lowercase, single words or short phrases
- Only extract actions that are genuinely actionable tasks
- If the thought is just a note/observation, that's fine — not everything needs an action`,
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

    // Parse the JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Ensure action IDs are unique
    if (parsed.actions) {
      parsed.actions = parsed.actions.map(
        (a: { text: string; completed?: boolean }, i: number) => ({
          id: `${id}_action_${i}`,
          text: a.text,
          completed: a.completed ?? false,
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
