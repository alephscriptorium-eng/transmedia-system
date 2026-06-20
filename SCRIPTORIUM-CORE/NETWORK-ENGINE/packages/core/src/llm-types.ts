// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

export type MessageRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface LLMTokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cached_tokens?: number;
  cache_write_tokens?: number;
}

/** @alias LLMTokenUsage */
export type ChatUsage = LLMTokenUsage;

/** @alias LLMTokenUsage */
export type TokenUsage = LLMTokenUsage;

export interface LLMJobMeta {
  createdAt?: string;
  lastModel?: string | null;
  pinnedModel?: string;
  processedAt?: string;
  usage?: LLMTokenUsage;
  sessionId?: string;
  turn?: number;
  openrouterSessionId?: string;
  lastResponseId?: string;
  compressContext?: boolean;
  enableCache?: boolean;
  /** Agent-defined traceability (agent, seq, source, scene_id, etc.) */
  [key: string]:
    | string
    | number
    | boolean
    | null
    | LLMTokenUsage
    | undefined;
}

export interface LLMConversationJob {
  id?: string;
  messages: ChatMessage[];
  meta?: LLMJobMeta;
}

/** @alias LLMConversationJob */
export type ConversationJob = LLMConversationJob;

/** @alias LLMJobMeta */
export type ConversationMeta = LLMJobMeta;

/** Pricing in USD per 1M tokens (display-ready). */
export interface ModelPricing {
  prompt: number;
  completion: number;
}

export interface LLMModelInfo {
  id: string;
  name: string;
  pricing: ModelPricing;
}

/** @alias LLMModelInfo */
export type OpenRouterModel = LLMModelInfo;

export interface ModelDisplayInfo {
  id: string;
  name: string;
  promptPerMillion: number;
  completionPerMillion: number;
}

export interface LLMCompletionResult {
  content: string;
  model: string;
  usage?: LLMTokenUsage;
}

/** @alias LLMCompletionResult */
export type ChatCompletionResult = LLMCompletionResult;

/** @alias LLMCompletionResult */
export type ChatResult = LLMCompletionResult;

export function hasStableSessionId(job: LLMConversationJob): boolean {
  return !!(
    job.meta?.sessionId?.trim() ||
    job.meta?.openrouterSessionId?.trim() ||
    job.id?.trim()
  );
}
