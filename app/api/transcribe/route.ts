import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI();

/**
 * Handle speech-to-text (STT) transcription requests.
 * Accepts multipart/form-data with an 'audio' file.
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "Missing audio file in request body" }, { status: 400 });
    }

    // Convert file to buffer
    const buffer = Buffer.from(await audioFile.arrayBuffer());

    // OpenAI Whisper transcription example
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      response_format: "verbose_json",
    });

    return NextResponse.json({
      text: transcription.text,
      language: transcription.language,
      duration: transcription.duration,
      status: "success",
    });
  } catch (error) {
    console.error("Transcription Error:", error);
    return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 500 });
  }
}
