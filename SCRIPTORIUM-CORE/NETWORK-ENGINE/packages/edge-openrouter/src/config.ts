// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

export interface OpenRouterConfig {
  apiKey: string;
  defaultModel?: string;
  modelsCacheTtlMs: number;
  modelsFreeOnly: boolean;
  modelsMaxPromptPerM?: number;
  modelsMaxCompletionPerM?: number;
  llmMaxRetries: number;
  llmRetryBaseMs: number;
  llmRetryMaxMs: number;
}

export interface RetryConfig {
  llmMaxRetries: number;
  llmRetryBaseMs: number;
  llmRetryMaxMs: number;
}

export function retryConfigFromOpenRouter(
  config: OpenRouterConfig,
): RetryConfig {
  return {
    llmMaxRetries: config.llmMaxRetries,
    llmRetryBaseMs: config.llmRetryBaseMs,
    llmRetryMaxMs: config.llmRetryMaxMs,
  };
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export function assertOpenRouterConfig(config: OpenRouterConfig): void {
  if (!config.apiKey) {
    throw new ConfigError(
      "OPENROUTER_API_KEY is required. Copy .env.example to .env and set your key.",
    );
  }
}

export function getModelFilterMeta(config: OpenRouterConfig): {
  freeOnly: boolean;
  maxPromptPerM: number | undefined;
  maxCompletionPerM: number | undefined;
  active: boolean;
  description: string;
} {
  const parts: string[] = [];
  if (config.modelsFreeOnly) parts.push("free only");
  if (config.modelsMaxPromptPerM !== undefined) {
    parts.push(`prompt ≤ $${config.modelsMaxPromptPerM}/M`);
  }
  if (config.modelsMaxCompletionPerM !== undefined) {
    parts.push(`completion ≤ $${config.modelsMaxCompletionPerM}/M`);
  }
  const active = parts.length > 0;
  return {
    freeOnly: config.modelsFreeOnly,
    maxPromptPerM: config.modelsMaxPromptPerM,
    maxCompletionPerM: config.modelsMaxCompletionPerM,
    active,
    description: active
      ? `Model filter active: ${parts.join(", ")}`
      : "No model price filters active",
  };
}
