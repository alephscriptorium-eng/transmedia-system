// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type {
  LLMCompletionResult,
  LLMConversationJob,
  LLMModelInfo,
  LLMTokenUsage,
} from "@network-engine/core";
import type { DeckEventType, DeckStateType } from "./states.ts";
import type { LogLevel } from "./log-emitter.ts";

import type { JobSession } from "./job-session.ts";

export interface LLMRequestContext {
  emit: (
    event: DeckEventType,
    state: DeckStateType,
    meta?: Record<string, unknown>,
    level?: LogLevel,
  ) => Promise<void>;
  session?: JobSession;
}

export interface LLMProvider {
  sendChat(
    job: LLMConversationJob,
    model: string,
    context: LLMRequestContext,
  ): Promise<LLMCompletionResult>;
  listModels?(): Promise<LLMModelInfo[]>;
}

export type ModelResolver = (
  job: LLMConversationJob,
  context: LLMRequestContext,
) => Promise<string>;

export function appendAssistantMessage(
  job: LLMConversationJob,
  content: string,
  model: string,
  usage?: LLMTokenUsage,
): LLMConversationJob {
  const sessionId = job.meta?.sessionId ?? job.id;
  const openrouterSessionId =
    job.meta?.openrouterSessionId ?? job.meta?.sessionId ?? job.id;
  const priorTurn = job.meta?.turn;
  const nextTurn = priorTurn != null ? priorTurn + 1 : 1;

  return {
    ...job,
    messages: [...job.messages, { role: "assistant", content }],
    meta: {
      ...job.meta,
      sessionId,
      openrouterSessionId,
      turn: nextTurn,
      lastModel: model,
      processedAt: new Date().toISOString(),
      usage,
    },
  };
}
