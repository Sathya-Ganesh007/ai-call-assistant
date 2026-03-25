import { NextResponse } from "next/server";
import openai from "@/lib/ai";

/**
 * Handle AI Voice generation requests.
 * This endpoint usually processes text-to-speech requests.
 */
export async function POST(request: Request) {
  try {
    const { text, voice = "alloy" } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Text is required for voice generation" }, { status: 400 });
    }

    // OpenAI Speech generation example
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice,
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    // Send visual audio response
    return new Response(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
      },
      status: 200,
    });
  } catch (error) {
    console.error("Voice Generation Error:", error);
    return NextResponse.json({ error: "Voice synthesis failed" }, { status: 500 });
  }
}
