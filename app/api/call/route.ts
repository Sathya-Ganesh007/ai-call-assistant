import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    console.log("Incoming call payload:", data);

    // TODO: Process call with AI provider (e.g., Twilio webhook or Vapi)
    
    return NextResponse.json({
      status: "success",
      message: "Call received and being processed.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Call extraction error:", error);
    return NextResponse.json({ error: "Failed to process call request" }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({ message: "Call API is healthy" });
}
