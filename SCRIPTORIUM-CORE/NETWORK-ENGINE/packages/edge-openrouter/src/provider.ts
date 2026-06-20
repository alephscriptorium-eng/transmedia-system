// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMCompletionResult, LLMConversationJob } from "@network-engine/core";
import type { LLMProvider, LLMRequestContext } from "@network-engine/llm-runtime";
import { DeckEvent, DeckState } from "@network-engine/llm-runtime";
import type { OpenRouterClientConfig } from "./client.ts";
import { getOpenRouterClient } from "./client.ts";
import type { RetryPolicyConfig } from "./retry.ts";
import { defaultRetryPolicy, withRetryableRequest } from "./retry.ts";
import { resolveOpenRouterSessionId } from "./sessionId.ts";

export interface OpenRouterProviderConfig {
  client: OpenRouterClientConfig;
  retry?: RetryPolicyConfig;
}

function extractContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (content == null) return "";
  return JSON.stringify(content);
}

function isAnthropicCompatible(model: string): boolean {
  return (
    model.startsWith("anthropic/") || model.startsWith("openrouter/anthropic/")
  );
}

export function createOpenRouterProvider(
  config: OpenRouterProviderConfig,
): LLMProvider {
  const retryPolicy = config.retry ?? defaultRetryPolicy;

  return {
    async sendChat(
      job: LLMConversationJob,
      model: string,
      context: LLMRequestContext,
    ): Promise<LLMCompletionResult> {
      const client = getOpenRouterClient(config.client);
      const resolved = resolveOpenRouterSessionId(job);
      const sessionId = resolved.sessionId;

      if (resolved.synthetic) {
        await context.emit(
          DeckEvent.SESSION_CONTINUE,
          DeckState.JOB_LLM_REQUESTING,
          {
            model,
            sessionId,
            sessionIdSource: resolved.source,
            warning:
              "No sessionId/job.id in conversation; generated ephemeral OpenRouter session id",
          },
          "warn",
        );
      }

      const enableCache = job.meta?.enableCache !== false;
      const useCacheControl = isAnthropicCompatible(model) && enableCache;
      const useContextCompression = job.meta?.compressContext === true;

      if (useContextCompression) {
        await context.emit(
          DeckEvent.CONTEXT_COMPRESSED,
          DeckState.JOB_LLM_REQUESTING,
          { model, sessionId },
        );
      }

      const { result } = await withRetryableRequest(
        async (): Promise<LLMCompletionResult> => {
          const response = await client.chat.send({
            chatRequest: {
              model,
              messages: job.messages.map((message) => ({
                role: message.role,
                content: message.content,
              })),
              stream: false,
              sessionId,
              ...(useCacheControl
                ? { cacheControl: { type: "ephemeral" as const } }
                : {}),
              ...(useContextCompression
                ? { plugins: [{ id: "context-compression" as const }] }
                : {}),
            },
          });

          const content = extractContent(response.choices[0]?.message?.content);

          const cachedTokens = response.usage?.promptTokensDetails?.cachedTokens;
          const cacheWriteTokens =
            response.usage?.promptTokensDetails?.cacheWriteTokens;

          const usage = response.usage
            ? {
                prompt_tokens: response.usage.promptTokens,
                completion_tokens: response.usage.completionTokens,
                total_tokens: response.usage.totalTokens,
                ...(cachedTokens != null ? { cached_tokens: cachedTokens } : {}),
                ...(cacheWriteTokens != null
                  ? { cache_write_tokens: cacheWriteTokens }
                  : {}),
              }
            : undefined;

          if (cachedTokens != null && cachedTokens > 0) {
            await context.emit(DeckEvent.CACHE_HIT, DeckState.JOB_LLM_RECEIVED, {
              model: response.model,
              sessionId,
              cachedTokens,
              cacheWriteTokens,
              promptTokens: response.usage?.promptTokens,
            });
          }

          return {
            content,
            model: response.model,
            usage,
          };
        },
        retryPolicy,
        {
          onRetry: async ({ attempt, maxAttempts, statusCode, delayMs, error }) => {
            await context.emit(
              DeckEvent.LLM_REQUEST_RETRY,
              DeckState.JOB_LLM_RETRYING,
              {
                model,
                attempt,
                maxAttempts,
                statusCode,
                delayMs,
                error: error instanceof Error ? error.message : String(error),
              },
              "warn",
            );
          },
        },
      );

      return result;
    },
  };
}
