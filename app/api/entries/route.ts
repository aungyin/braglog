import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { entries } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const allEntries = await db
      .select()
      .from(entries)
      .where(eq(entries.sessionId, sessionId))
      .orderBy(desc(entries.createdAt))
      .limit(50);

    return NextResponse.json(allEntries);
  } catch (error) {
    console.error("Error fetching entries:", error);
    return NextResponse.json(
      { error: "Failed to fetch entries" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      sessionId,
      date,
      eventName,
      targetAudience,
      impact,
      eventDetails,
      moodTag,
      summary,
      suggestions,
    } = body;

    if (!sessionId || !eventName || !targetAudience || !impact || !eventDetails || !date) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const [newEntry] = await db
      .insert(entries)
      .values({
        sessionId,
        date,
        eventName,
        targetAudience,
        impact,
        eventDetails,
        moodTag: moodTag || "neutral",
        summary: summary || "",
        suggestions: suggestions || [],
      })
      .returning();

    return NextResponse.json(newEntry, { status: 201 });
  } catch (error) {
    console.error("Error creating entry:", error);
    return NextResponse.json(
      { error: "Failed to create entry" },
      { status: 500 }
    );
  }
}
