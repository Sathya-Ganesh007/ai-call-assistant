// AI Configuration using Vercel AI SDK and OpenAI Provider
import { createOpenAI } from "@ai-sdk/openai";

export const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const aiConfig = {
  model: openai("gpt-4-turbo"),
  voice: "alloy", // For TTS-1 if needed
};

export default openai;

