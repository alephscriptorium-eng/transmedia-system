// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import {
  DeckEvent,
  DeckState,
  JobSession,
  OperatorQuitError,
  runConcurrentJobs,
  type LLMProvider,
  type LogEmitter,
  type ModelResolver,
} from "@network-engine/llm-runtime";
import type { FsTransportConfig } from "./config.ts";
import { getEffectiveMaxConcurrency } from "./config.ts";
import { processConversationFile } from "./processor.ts";

export interface FsBatchDeps {
  provider: LLMProvider;
  resolveModel: ModelResolver;
  log: LogEmitter;
  config: FsTransportConfig;
}

export async function processBatch(deps: FsBatchDeps): Promise<void> {
  const { log, config } = deps;
  const effectiveMaxConcurrency = getEffectiveMaxConcurrency(config);

  const entries = await readdir(config.inputDir, { withFileTypes: true });
  const jsonFiles = entries
    .filter((e) => e.isFile() && e.name.endsWith(".json"))
    .map((e) => join(config.inputDir, e.name))
    .sort();

  if (jsonFiles.length === 0) {
    log.emit({
      event: DeckEvent.BATCH_EMPTY,
      state: DeckState.BATCH_DONE,
      level: "warn",
    });
    return;
  }

  log.emit({
    event: DeckEvent.BATCH_START,
    state: DeckState.BATCH_RUNNING,
    meta: {
      fileCount: jsonFiles.length,
      maxConcurrency: effectiveMaxConcurrency,
      jobDelayMs: config.jobDelayMs,
    },
  });

  let processed = 0;
  let failed = 0;
  let skipped = 0;

  try {
    await runConcurrentJobs(jsonFiles, {
      maxConcurrency: effectiveMaxConcurrency,
      jobDelayMs: config.jobDelayMs,
      run: async (filePath) => {
        const session = new JobSession(filePath, DeckState.JOB_QUEUED, deps.log);

        log.emit({
          event: DeckEvent.JOB_DEQUEUED,
          state: DeckState.JOB_PROCESSING,
          file: filePath,
          fileName: basename(filePath),
          jobId: session.id,
        });

        const result = await processConversationFile(session, deps);
        if (result.outcome === "completed") processed++;
        else if (result.outcome === "skipped") skipped++;
        else failed++;
      },
    });
  } catch (error) {
    if (error instanceof OperatorQuitError) {
      log.emit({
        event: DeckEvent.BATCH_COMPLETE,
        state: DeckState.BATCH_DONE,
        level: "warn",
        meta: { processed, failed, skipped, reason: "operator_quit" },
      });
      return;
    }
    throw error;
  }

  log.emit({
    event: DeckEvent.BATCH_COMPLETE,
    state: DeckState.BATCH_DONE,
    meta: { processed, failed, skipped, fileCount: jsonFiles.length },
  });
}
