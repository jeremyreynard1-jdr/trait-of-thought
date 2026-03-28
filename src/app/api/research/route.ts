import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export async function POST(req: NextRequest) {
  if (!ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  const { query, thoughtText } = await req.json();

  try {
    // Use Claude to generate a helpful research summary
    // In a future version, this could use web search APIs for real-time data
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
            content: `The user captured this thought: "${thoughtText}"

They want to research: "${query}"

Provide a helpful, concise research summary. Include:
- Key things to know or consider
- Practical next steps
- Specific tips or recommendations

Keep it brief and actionable — this appears inline in a note card, not a full page. Use short paragraphs and bullet points. 3-5 bullet points max.`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Research failed" }, { status: 500 });
    }

    const data = await response.json();
    const result = data.content[0]?.text || "Couldn't complete research.";

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Research error:", error);
    return NextResponse.json({ error: "Research failed" }, { status: 500 });
  }
}
