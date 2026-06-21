import { getAiConfig } from "./config";
import { buildFallbackDocumentReview } from "./fallbacks";
import {
  buildDocumentReviewUserPrompt,
  DOCUMENT_REVIEW_SYSTEM_PROMPT,
} from "./prompts";
import {
  AiApiError,
  type ChatCompletionOptions,
  type ChatCompletionResult,
  type ChatMessage,
  type DocumentReviewResult,
} from "./types";

type OpenRouterChatResponse = {
  model?: string;
  choices?: Array<{
    finish_reason?: string | null;
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
    code?: string;
  };
};

function getAiErrorMessage(error: AiApiError): string {
  if (error.code === "insufficient_quota") {
    return "AI provider quota exceeded. Check billing on OpenRouter or your model provider.";
  }

  if (error.status === 401) {
    return "Invalid API key. Check AI_API_KEY or OPENROUTER_API_KEY in .env.local.";
  }

  if (error.status === 429) {
    return "AI rate limit reached. Wait a moment and try again.";
  }

  return error.message || "The AI service returned an error.";
}

export class AiService {
  private readonly config = getAiConfig();

  isEnabled(): boolean {
    return this.config.enabled;
  }

  isConfigured(): boolean {
    return this.config.enabled && this.config.apiKey.length > 0;
  }

  async createChatCompletion(
    messages: ChatMessage[],
    options: ChatCompletionOptions = {},
  ): Promise<ChatCompletionResult> {
    if (!this.config.enabled) {
      throw new AiApiError("AI is disabled (AI_ENABLED=false).", 503, "ai_disabled");
    }

    if (!this.config.apiKey) {
      throw new AiApiError("AI API key is not configured.", 503, "missing_api_key");
    }

    const url = `${this.config.baseUrl.replace(/\/$/, "")}/chat/completions`;
    const body = {
      model: this.config.model,
      messages,
      temperature: options.temperature ?? this.config.reviewTemperature,
      max_tokens: options.maxTokens ?? this.config.maxOutputTokens,
    };

    if (this.config.debug) {
      console.log("[AiService] Request:", { url, model: body.model, messages: body.messages.length });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": this.config.appUrl,
        "X-Title": this.config.appName,
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json()) as OpenRouterChatResponse;

    if (this.config.debug) {
      console.log("[AiService] Response status:", response.status);
    }

    if (!response.ok) {
      const message = data.error?.message ?? `AI request failed with status ${response.status}.`;
      throw new AiApiError(message, response.status, data.error?.code);
    }

    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new AiApiError("AI returned an empty response.", 502, "empty_response");
    }

    return {
      content,
      model: data.model ?? this.config.model,
      finishReason: data.choices?.[0]?.finish_reason ?? null,
    };
  }

  async generateDocumentReview(documentText: string): Promise<DocumentReviewResult> {
    if (!this.config.enabled) {
      return {
        content: buildFallbackDocumentReview(documentText),
        source: "fallback",
        warning: "AI is disabled. Set AI_ENABLED=true and add an API key for live reviews.",
      };
    }

    if (!this.config.apiKey) {
      return {
        content: buildFallbackDocumentReview(documentText),
        source: "fallback",
        warning: "No API key configured. Add OPENROUTER_API_KEY to .env.local.",
      };
    }

    try {
      const completion = await this.createChatCompletion([
        { role: "system", content: DOCUMENT_REVIEW_SYSTEM_PROMPT },
        { role: "user", content: buildDocumentReviewUserPrompt(documentText) },
      ]);

      return {
        content: completion.content,
        source: "ai",
      };
    } catch (error) {
      const warning =
        error instanceof AiApiError
          ? getAiErrorMessage(error)
          : "AI review failed. Showing fallback content.";

      console.error("[AiService] Document review failed:", error);

      return {
        content: buildFallbackDocumentReview(documentText),
        source: "fallback",
        warning,
      };
    }
  }
}

export const aiService = new AiService();
