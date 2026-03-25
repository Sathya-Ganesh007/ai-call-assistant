import { createAnthropic } from '@ai-sdk/anthropic';

export const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const aiConfig = {
  model: anthropic('claude-sonnet-4-20250514'),
};

export default anthropic;
