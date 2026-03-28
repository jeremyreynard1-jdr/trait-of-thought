import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export async function POST(req: NextRequest) {
  if (!ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  const { suggestionText, thoughtText } = await req.json();

  try {
    // Use Claude to parse the event details from the suggestion text
    const today = new Date().toISOString().split("T")[0];
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 256,
        messages: [
          {
            role: "user",
            content: `Today is ${today}. Parse this into a calendar event.

Original thought: "${thoughtText}"
Suggestion: "${suggestionText}"

Return ONLY valid JSON:
{
  "title": "short event title",
  "date": "YYYY-MM-DD (best guess based on context)",
  "time": "HH:MM in 24h format, or null if no time specified",
  "description": "brief context from the original thought"
}

If "next Monday" is mentioned, calculate the actual date. If "before April 15" pick a reminder date a few days before.`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Calendar parsing failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content = data.content[0]?.text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse event" },
        { status: 500 }
      );
    }

    const event = JSON.parse(jsonMatch[0]);

    // Generate a Google Calendar URL for quick add
    const startDate = event.time
      ? `${event.date.replace(/-/g, "")}T${event.time.replace(":", "")}00`
      : event.date.replace(/-/g, "");
    const endDate = event.time
      ? `${event.date.replace(/-/g, "")}T${String(parseInt(event.time.split(":")[0]) + 1).padStart(2, "0")}${event.time.split(":")[1]}00`
      : event.date.replace(/-/g, "");

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(event.description || "")}`;

    return NextResponse.json({
      event,
      calendarUrl,
      message: `Created reminder: "${event.title}" on ${event.date}${event.time ? ` at ${event.time}` : ""}`,
    });
  } catch (error) {
    console.error("Calendar error:", error);
    return NextResponse.json(
      { error: "Calendar creation failed" },
      { status: 500 }
    );
  }
}
