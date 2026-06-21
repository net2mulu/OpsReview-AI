export type AiConfig = {
  enabled: boolean;
  apiKey: string;
  baseUrl: string;
  model: string;
  maxOutputTokens: number;
  appUrl: string;
  appName: string;
  debug: boolean;
  reviewTemperature: number;
};

export function getAiConfig(): AiConfig {
  return {
    enabled: process.env.AI_ENABLED === "true",
    apiKey: process.env.AI_API_KEY ?? process.env.OPENROUTER_API_KEY ?? "",
    baseUrl: process.env.AI_BASE_URL ?? "https://openrouter.ai/api/v1",
    model: process.env.AI_MODEL ?? "openai/gpt-4o-mini",
    maxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS ?? "4096"),
    appUrl: process.env.AI_APP_URL ?? "http://localhost:3000",
    appName: process.env.AI_APP_NAME ?? "OpsReview AI",
    debug: process.env.AI_DEBUG === "true",
    reviewTemperature: Number(process.env.AI_REVIEW_TEMPERATURE ?? "0.2"),
  };
}
