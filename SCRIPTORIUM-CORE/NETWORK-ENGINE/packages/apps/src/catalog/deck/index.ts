import { getEnv } from "@network-engine/core";
import { createDefaultFsConfig } from "@network-engine/edge-llm-fs";
import type { AppDescriptor } from "../types";
import { deckApp } from "./app";

function parseOptionalPositive(raw: string | undefined): number | undefined {
  if (!raw?.trim()) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export const deckDescriptor: AppDescriptor<typeof deckApp> = {
  app: deckApp,
  provideConfig: () => {
    const fs = createDefaultFsConfig();
    return {
      apiKey: getEnv("OPENROUTER_API_KEY", ""),
      defaultModel: process.env.DEFAULT_MODEL,
      watch: process.argv.includes("--watch"),
      fs,
      models: {
        modelsFreeOnly: process.env.MODELS_FREE_ONLY === "true",
        modelsMaxPromptPerM: parseOptionalPositive(
          process.env.MODELS_MAX_PROMPT_PER_M,
        ),
        modelsMaxCompletionPerM: parseOptionalPositive(
          process.env.MODELS_MAX_COMPLETION_PER_M,
        ),
        modelsCacheTtlMs: Number(process.env.MODELS_CACHE_TTL_MS ?? 300_000),
      },
      retry: {
        llmMaxRetries: Math.max(1, Number(process.env.LLM_MAX_RETRIES ?? 4)),
        llmRetryBaseMs: Math.max(
          100,
          Number(process.env.LLM_RETRY_BASE_MS ?? 1000),
        ),
        llmRetryMaxMs: Math.max(
          1000,
          Number(process.env.LLM_RETRY_MAX_MS ?? 30_000),
        ),
      },
    };
  },
};
