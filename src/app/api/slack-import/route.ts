import { NextRequest, NextResponse } from "next/server";

// This endpoint accepts an array of Slack messages and returns them
// formatted as thoughts. The actual Slack fetching happens client-side
// or via a seed script, since Slack OAuth would be needed for production.
export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  if (!messages || !Array.isArray(messages)) {
    return NextResponse.json({ error: "No messages provided" }, { status: 400 });
  }

  const thoughts = messages.map(
    (msg: { text: string; ts: string }, i: number) => ({
      id: `slack-${msg.ts || Date.now() + i}`,
      rawText: msg.text,
      cleanedText: msg.text,
      source: "slack" as const,
      category: "uncategorized" as const,
      tags: [],
      actions: [],
      createdAt: msg.ts
        ? new Date(parseFloat(msg.ts) * 1000).toISOString()
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      synced: false,
      processedByAI: false,
    })
  );

  return NextResponse.json({ thoughts });
}
