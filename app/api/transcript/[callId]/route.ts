import { fetchCallTranscript } from '@/lib/crm';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ callId: string }> }
) {
  try {
    const { callId } = await params;
    const transcript = await fetchCallTranscript(callId);
    if (!transcript) {
      return Response.json({ error: 'Transcript not found' }, { status: 404 });
    }
    return Response.json(transcript);
  } catch (error) {
    console.error("Transcript API Error:", error);
    return Response.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
