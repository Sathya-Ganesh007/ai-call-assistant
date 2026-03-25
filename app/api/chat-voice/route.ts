import { generateText } from 'ai';
import { anthropic } from '@/lib/ai';
import { fetchCallerFromCRM } from '@/lib/crm';
import { buildWebPrompt } from '@/lib/prompts';

/**
 * AI Voice generation endpoint for browser chat UI.
 * Uses the specialized Web UI prompt.
 */
export async function POST(req: Request) {
  try {
    const { messages, callerPhone } = await req.json();

    if (!messages) {
      return Response.json({ error: "Missing messages in request body" }, { status: 400 });
    }

    // 1. Identify caller context from CRM via phone number
    const callerData = await fetchCallerFromCRM(callerPhone);

    // 2. Generation with specialized Web-Aware prompt
    const { text } = await generateText({
      model: anthropic('claude-sonnet-4-20250514'),
      system: buildWebPrompt(callerData),
      messages,
      maxOutputTokens: 300, // Longer responses allowed for Web Chat UI
    });

    return Response.json({ reply: text });
  } catch (error) {
    console.error("Chat Voice Error:", error);
    return Response.json({ error: "Failed to generate AI response" }, { status: 500 });
  }
}
