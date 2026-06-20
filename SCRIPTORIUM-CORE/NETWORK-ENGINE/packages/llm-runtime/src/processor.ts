// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMConversationJob } from "@network-engine/core";
import type { JobSession } from "./job-session.ts";
import type { LLMProvider, ModelResolver } from "./provider.ts";
import { appendAssistantMessage } from "./provider.ts";
import { JobSkippedError, OperatorQuitError } from "./errors.ts";
import { DeckEvent, DeckState } from "./states.ts";

export type JobOutcome = "completed" | "failed" | "skipped";

export type JobFailureReason = "validation" | "model" | "llm" | "output";

export interface JobResult {
  outcome: JobOutcome;
  failureReason?: JobFailureReason;
  updatedJob?: LLMConversationJob;
}

export interface ProcessJobDeps {
  provider: LLMProvider;
  resolveModel: ModelResolver;
}

function messageStats(messages: { role: string; content: string }[]) {
  const promptChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  const roles = messages.reduce<Record<string, number>>((acc, m) => {
    acc[m.role] = (acc[m.role] ?? 0) + 1;
    return acc;
  }, {});
  return { messageCount: messages.length, promptChars, roles };
}

function hasPriorAssistantMessages(messages: { role: string }[]): boolean {
  const lastIndex = messages.length - 1;
  return messages
    .slice(0, lastIndex)
    .some((message) => message.role === "assistant");
}

export async function processConversationJob(
  session: JobSession,
  job: LLMConversationJob,
  deps: ProcessJobDeps,
): Promise<JobResult> {
  const { provider, resolveModel } = deps;

  try {
    await session.emit(DeckEvent.JOB_START, DeckState.JOB_PROCESSING);

    const stats = messageStats(job.messages);
    await session.emit(DeckEvent.CONVERSATION_LOADED, DeckState.JOB_VALIDATED, {
      jobId: job.id,
      messageCount: stats.messageCount,
      promptChars: stats.promptChars,
      roles: stats.roles,
      sessionId: job.meta?.sessionId ?? job.id,
      turn: job.meta?.turn,
    });

    const isContinuation =
      (job.meta?.turn != null && job.meta.turn > 1) ||
      (stats.messageCount > 1 && hasPriorAssistantMessages(job.messages));

    if (isContinuation) {
      await session.emit(DeckEvent.SESSION_CONTINUE, DeckState.JOB_VALIDATED, {
        sessionId: job.meta?.sessionId ?? job.id,
        turn: job.meta?.turn,
        messageCount: stats.messageCount,
      });
    }

    let model: string;
    try {
      model = await resolveModel(job, {
        emit: (event, state, meta, level) =>
          session.emit(event, state, meta ?? {}, level),
        session,
      });
    } catch (error) {
      if (error instanceof JobSkippedError || error instanceof OperatorQuitError) {
        throw error;
      }
      await session.emit(
        DeckEvent.MODEL_PICK_FAILED,
        DeckState.JOB_FAILED,
        {
          error: error instanceof Error ? error.message : String(error),
        },
        "error",
      );
      return { outcome: "failed", failureReason: "model" };
    }

    let result;
    const llmStartedAt = Date.now();
    try {
      await session.emit(DeckEvent.LLM_REQUEST_START, DeckState.JOB_LLM_REQUESTING, {
        model,
        messageCount: stats.messageCount,
        promptChars: stats.promptChars,
        roles: stats.roles,
      });
      result = await provider.sendChat(job, model, {
        emit: (event, state, meta, level) =>
          session.emit(event, state, meta ?? {}, level),
      });
    } catch (error) {
      if (error instanceof JobSkippedError || error instanceof OperatorQuitError) {
        throw error;
      }
      await session.emit(
        DeckEvent.LLM_FAILED,
        DeckState.JOB_FAILED,
        {
          model,
          error: error instanceof Error ? error.message : String(error),
          llmElapsedMs: Date.now() - llmStartedAt,
        },
        "error",
      );
      return { outcome: "failed", failureReason: "llm" };
    }

    const llmElapsedMs = Date.now() - llmStartedAt;
    const preview = result.content.slice(0, 120);
    await session.emit(DeckEvent.LLM_RESPONSE, DeckState.JOB_LLM_RECEIVED, {
      model: result.model,
      llmElapsedMs,
      promptTokens: result.usage?.prompt_tokens,
      completionTokens: result.usage?.completion_tokens,
      totalTokens: result.usage?.total_tokens,
      cachedTokens: result.usage?.cached_tokens,
      cacheWriteTokens: result.usage?.cache_write_tokens,
      responseChars: result.content.length,
      preview: `${preview}${result.content.length > 120 ? "…" : ""}`,
    });

    const updated = appendAssistantMessage(
      job,
      result.content,
      result.model,
      result.usage,
    );

    await session.emit(DeckEvent.JOB_DONE, DeckState.JOB_COMPLETED, {
      fileName: session.fileName,
      outputModel: result.model,
      totalTokens: result.usage?.total_tokens,
    });

    return { outcome: "completed", updatedJob: updated };
  } catch (error) {
    if (error instanceof JobSkippedError) {
      return { outcome: "skipped" };
    }
    if (error instanceof OperatorQuitError) {
      throw error;
    }
    throw error;
  }
}
