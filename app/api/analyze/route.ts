import { google } from "@ai-sdk/google";
import { streamText } from "ai";

export async function POST(req: Request) {
  const { eventName, targetAudience, impact, eventDetails } = await req.json();

  const result = streamText({
    model: google("gemini-3.5-flash"),
    system: `You are an experienced engineering manager and leadership coach. Analyze the journal entry and provide a JSON response with:
1. moodTag: one word from [anxious, calm, excited, productive, frustrated, proud, overwhelmed, satisfied]
2. summary: one sentence summary (max 200 chars)
3. suggestions: exactly 2 improvement suggestions from a management perspective

Respond ONLY with valid JSON in this exact format:
{"moodTag": "string", "summary": "string", "suggestions": ["string", "string"]}

Be concise, constructive, and professional.`,
    prompt: `Event: ${eventName}
Target Audience: ${targetAudience}
Impact: ${impact}
Details: ${eventDetails}`,
  });

  return result.toTextStreamResponse();
}
