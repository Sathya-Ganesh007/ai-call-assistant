import { generateText } from 'ai';
import { anthropic } from '@/lib/ai';
import twilio from 'twilio';
import { fetchCallerFromCRM, updateLeadStatus, bookAppointment, extractDateTime } from '@/lib/crm';
import { buildPhonePrompt } from '@/lib/prompts';

/**
 * AI Voice generation endpoint for Twilio phone calls.
 * Uses centralized, role-aware system prompts and persists history via Search Params.
 */
export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    const isForm = contentType.includes('application/x-www-form-urlencoded');
    
    if (!isForm) {
      return Response.json({ error: "Invalid content type for Twilio webhook" }, { status: 400 });
    }

    const formData = await req.formData();
    const transcript = formData.get('SpeechResult') as string || '';
    const callerPhone = formData.get('From') as string || '';

    // Conversation history is maintained in the TwiML action URL
    const url = new URL(req.url);
    const historyRaw = url.searchParams.get('ConversationHistory') || '[]';
    const lang = url.searchParams.get('lang') || 'en';

    // 1. Identify caller context from CRM
    const callerData = await fetchCallerFromCRM(callerPhone);

    // 2. Build history
    const history = JSON.parse(decodeURIComponent(historyRaw));
    history.push({ role: 'user', content: transcript });

    // 3. AI Generation with specialized Phone-Aware prompt
    const { text } = await generateText({
      model: anthropic('claude-sonnet-4-20250514'),
      system: buildPhonePrompt(callerData),
      messages: history,
      maxOutputTokens: 150, // Short responses for Twilio voice
    });

    // 4. Handle any detected CRM write-actions
    await handleCRMActions(text, callerData);

    // 5. Update and slice history
    history.push({ role: 'assistant', content: text });
    const updatedHistory = encodeURIComponent(JSON.stringify(history.slice(-10)));

    // 6. TwiML Response
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(text);
    const gather = twiml.gather({
      input: ['speech'],
      speechTimeout: 'auto',
      action: `/api/voice?ConversationHistory=${updatedHistory}&lang=${lang}`,
      method: 'POST',
    });
    
    gather.say('Still listening...');

    return new Response(twiml.toString(), {
      headers: { 'Content-Type': 'text/xml' },
    });
  } catch (error) {
    console.error("Voice Generation Error:", error);
    return Response.json({ error: "Failed to generate AI response" }, { status: 500 });
  }
}

/**
 * Identify intent in Claude's response to trigger CRM updates.
 */
async function handleCRMActions(text: string, callerData: any) {
  const lower = text.toLowerCase();

  if (lower.includes('updating your status') || lower.includes('marking as qualified')) {
    await updateLeadStatus(callerData.id, 'Qualified');
  }

  if (lower.includes('appointment booked') || lower.includes('scheduled for')) {
    const datetime = extractDateTime(text);
    await bookAppointment(callerData.id, datetime);
  }
}
