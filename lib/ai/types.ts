export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatCompletionOptions = {
  temperature?: number;
  maxTokens?: number;
};

export type ChatCompletionResult = {
  content: string;
  model: string;
  finishReason: string | null;
};

export type ReviewSource = "ai" | "fallback";

export type DocumentReviewResult = {
  content: string;
  source: ReviewSource;
  warning?: string;
};

export class AiApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "AiApiError";
    this.status = status;
    this.code = code;
  }
}
