import { generateText } from 'ai';
import { anthropic } from '@/lib/ai';
import { dashboardAPIPrompt } from '@/lib/prompts';

/**
 * AI Dashboard API - Returns structured CRM dashboard data as JSON.
 * Uses the specialized dashboard API prompt to ensure valid JSON output.
 */
export async function POST(req: Request) {
  try {
    const { query = "Give me the current overview" } = await req.json().catch(() => ({}));

    // Generate clean JSON dashboard data from AI context (simulating actual CRM db query)
    const { text } = await generateText({
      model: anthropic('claude-sonnet-4-20250514'),
      system: dashboardAPIPrompt,
      prompt: query,
    });

    // Attempt to parse AI output as JSON if not already handled by a provider's tool format
    try {
      const dashboardData = JSON.parse(text);
      return Response.json(dashboardData);
    } catch (parseError) {
      console.error("Dashboard Parse Error:", text);
      return Response.json({ error: "Failed to parse dashboard data from AI output" }, { status: 500 });
    }
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return Response.json({ error: "Failed to generate dashboard data" }, { status: 500 });
  }
}

/**
 * GET fallback for basic dashboard health-check.
 */
export async function GET() {
  return Response.json({ status: "healthy", message: "Dashboard AI endpoint is active." });
}
