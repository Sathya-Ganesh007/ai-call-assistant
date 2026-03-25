import twilio from 'twilio';

export async function POST(req: Request) {
  const twiml = new twilio.twiml.VoiceResponse();

  // Gather speech input
  const gather = twiml.gather({
    input: ['speech'],
    speechTimeout: 'auto',
    action: '/api/voice',
    method: 'POST',
  });

  gather.say('Hello! How can I assist you today?');

  return new Response(twiml.toString(), {
    headers: { 'Content-Type': 'text/xml' },
  });
}
