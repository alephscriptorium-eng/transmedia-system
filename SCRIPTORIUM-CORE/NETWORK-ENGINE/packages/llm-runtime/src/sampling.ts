// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMProvider } from "./provider.ts";

/**
 * Abstract sampling contract — backend for domain contracts that need
 * cognitive tasks (critique, consistency check, etc.).
 * LLMProvider is the natural concrete implementation via edge adapters.
 */
export interface SamplingRequest {
  prompt: string;
  model?: string;
  meta?: Record<string, unknown>;
}

export interface SamplingResult {
  content: string;
  model: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface SamplingProvider {
  sample(request: SamplingRequest): Promise<SamplingResult>;
}

/**
 * Stub bridge: wraps LLMProvider as SamplingProvider.
 * Full ecosystem wiring deferred to MT-3+ integration sprint.
 */
export function createSamplingProviderFromLLM(
  provider: LLMProvider,
  defaultModel: string,
): SamplingProvider {
  return {
    async sample(request: SamplingRequest): Promise<SamplingResult> {
      const model = request.model ?? defaultModel;
      const result = await provider.sendChat(
        {
          messages: [{ role: "user", content: request.prompt }],
          meta: request.meta as import("@network-engine/core").LLMJobMeta | undefined,
        },
        model,
        {
          async emit() {},
        },
      );
      return {
        content: result.content,
        model: result.model,
        usage: result.usage,
      };
    },
  };
}
