import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export async function POST(req: NextRequest) {
  if (!ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  const { thoughtText, messages, suggestion } = await req.json();

  try {
    const conversationMessages = [
      {
        role: "user" as const,
        content: `You are a helpful, concise personal assistant embedded in a note-taking app called "Trait of Thought." The user captured this thought:

"${thoughtText}"

${suggestion ? `They clicked a suggestion: "${suggestion}"` : ""}

Help them think through this or take action. Be conversational, brief, and genuinely helpful — like a smart friend, not a corporate chatbot. Keep responses to 2-3 sentences unless they ask for detail.`,
      },
      ...(messages || []).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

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
        messages: conversationMessages,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Chat API error:", err);
      return NextResponse.json({ error: "Chat failed" }, { status: 500 });
    }

    const data = await response.json();
    const reply = data.content[0]?.text || "Sorry, I couldn't process that.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
