// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { basename } from "node:path";
import type { ModelResolver } from "@network-engine/llm-runtime";
import {
  DeckEvent,
  DeckState,
  JobSession,
  OperatorQuitError,
  processConversationJob,
  type JobResult,
  type LLMProvider,
  type LogEmitter,
} from "@network-engine/llm-runtime";
import {
  ConversationValidationError,
  loadConversation,
} from "./conversations.ts";
import type { FsTransportConfig } from "./config.ts";
import { moveToFailed, moveToOutput } from "./move.ts";

export type FsJobOutcome = JobResult["outcome"] | "quarantined";

export interface FsJobResult {
  outcome: FsJobOutcome;
  failureReason?: JobResult["failureReason"];
}

export interface FsProcessorDeps {
  provider: LLMProvider;
  resolveModel: ModelResolver;
  log: LogEmitter;
  config: FsTransportConfig;
}

export async function processConversationFile(
  session: JobSession,
  deps: FsProcessorDeps,
): Promise<FsJobResult> {
  const { provider, resolveModel, log, config } = deps;
  const { filePath } = session;

  try {
    let job;
    try {
      await session.emit(DeckEvent.VALIDATION_START, DeckState.JOB_VALIDATING);
      job = await loadConversation(filePath);
    } catch (error) {
      if (error instanceof ConversationValidationError) {
        await session.emit(
          DeckEvent.VALIDATION_FAILED,
          DeckState.JOB_FAILED,
          { error: error.message },
          "error",
        );
        try {
          await moveToFailed(filePath, session, config);
          return { outcome: "quarantined", failureReason: "validation" };
        } catch (moveError) {
          await session.emit(
            DeckEvent.OUTPUT_WRITE_FAILED,
            DeckState.JOB_FAILED,
            {
              error:
                moveError instanceof Error
                  ? moveError.message
                  : String(moveError),
            },
            "error",
          );
          return { outcome: "failed", failureReason: "validation" };
        }
      }
      throw error;
    }

    const result = await processConversationJob(session, job, {
      provider,
      resolveModel,
    });

    if (result.outcome === "completed" && result.updatedJob) {
      try {
        await session.emit(
          DeckEvent.OUTPUT_WRITE_START,
          DeckState.JOB_WRITING_OUTPUT,
        );
        const outputPath = await moveToOutput(
          filePath,
          result.updatedJob,
          session,
          config,
        );
        await session.emit(DeckEvent.OUTPUT_WRITTEN, DeckState.JOB_WRITING_OUTPUT, {
          outputPath,
          outputName: basename(outputPath),
        });
      } catch (error) {
        await session.emit(
          DeckEvent.OUTPUT_WRITE_FAILED,
          DeckState.JOB_FAILED,
          {
            error: error instanceof Error ? error.message : String(error),
          },
          "error",
        );
        return { outcome: "failed", failureReason: "output" };
      }
    }

    return result;
  } catch (error) {
    if (error instanceof OperatorQuitError) {
      throw error;
    }
    throw error;
  }
}
