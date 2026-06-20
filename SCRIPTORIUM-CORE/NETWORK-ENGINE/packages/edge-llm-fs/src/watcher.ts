// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import chokidar from "chokidar";
import { basename, join } from "node:path";
import {
  DeckEvent,
  DeckState,
  JobSession,
  OperatorQuitError,
  type LLMProvider,
  type LogEmitter,
  type ModelResolver,
} from "@network-engine/llm-runtime";
import type { FsTransportConfig } from "./config.ts";
import { getEffectiveMaxConcurrency } from "./config.ts";
import { processConversationFile } from "./processor.ts";

export interface FsWatcherDeps {
  provider: LLMProvider;
  resolveModel: ModelResolver;
  log: LogEmitter;
  config: FsTransportConfig;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function startWatcher(deps: FsWatcherDeps): Promise<void> {
  const { log, config } = deps;
  const effectiveMaxConcurrency = getEffectiveMaxConcurrency(config);

  log.emit({
    event: DeckEvent.WATCHER_START,
    state: DeckState.WATCHER_STARTING,
    meta: {
      inputDir: config.inputDir,
      debounceMs: config.debounceMs,
      maxConcurrency: effectiveMaxConcurrency,
    },
  });

  const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  const retryTimers = new Map<string, ReturnType<typeof setTimeout>>();
  const queue: string[] = [];
  const inFlight = new Set<string>();
  let activeWorkers = 0;
  let shutdownRequested = false;
  let shutdownFn: (() => void) | null = null;

  const scheduleApiFailureRetry = (filePath: string): void => {
    if (shutdownRequested || retryTimers.has(filePath)) return;
    if (inFlight.has(filePath)) return;

    retryTimers.set(
      filePath,
      setTimeout(() => {
        retryTimers.delete(filePath);
        if (shutdownRequested || inFlight.has(filePath) || queue.includes(filePath)) {
          return;
        }
        queue.push(filePath);
        log.emit({
          event: DeckEvent.JOB_ENQUEUED,
          state: DeckState.JOB_QUEUED,
          file: filePath,
          fileName: basename(filePath),
          meta: { queueDepth: queue.length, reason: "llm_failure_retry" },
        });
        tryDrain();
      }, config.failedJobRetryMs),
    );
  };

  const processOneJob = async (filePath: string): Promise<void> => {
    if (config.jobDelayMs > 0) await sleep(config.jobDelayMs);
    inFlight.add(filePath);

    const session = new JobSession(filePath, DeckState.JOB_QUEUED, log);

    log.emit({
      event: DeckEvent.JOB_DEQUEUED,
      state: DeckState.JOB_PROCESSING,
      file: filePath,
      fileName: basename(filePath),
      jobId: session.id,
      meta: { queueDepth: queue.length },
    });

    try {
      const result = await processConversationFile(session, deps);
      if (result.outcome === "failed" && result.failureReason !== "validation") {
        scheduleApiFailureRetry(filePath);
      }
    } catch (error) {
      if (error instanceof OperatorQuitError) {
        shutdownFn?.();
      }
      throw error;
    } finally {
      inFlight.delete(filePath);
    }
  };

  const tryDrain = (): void => {
    if (shutdownRequested) return;

    while (activeWorkers < effectiveMaxConcurrency && queue.length > 0) {
      const filePath = queue.shift()!;
      activeWorkers++;
      void processOneJob(filePath).finally(() => {
        activeWorkers--;
        tryDrain();
      });
    }
  };

  const enqueue = (filePath: string): void => {
    if (shutdownRequested || inFlight.has(filePath) || queue.includes(filePath)) {
      return;
    }

    log.emit({
      event: DeckEvent.FILE_DETECTED,
      state: DeckState.JOB_DETECTED,
      file: filePath,
      fileName: basename(filePath),
    });

    const existing = debounceTimers.get(filePath);
    if (existing) clearTimeout(existing);

    debounceTimers.set(
      filePath,
      setTimeout(() => {
        debounceTimers.delete(filePath);
        if (shutdownRequested) return;

        log.emit({
          event: DeckEvent.FILE_STABLE,
          state: DeckState.JOB_QUEUED,
          file: filePath,
          fileName: basename(filePath),
        });

        if (!queue.includes(filePath)) queue.push(filePath);

        log.emit({
          event: DeckEvent.JOB_ENQUEUED,
          state: DeckState.JOB_QUEUED,
          file: filePath,
          fileName: basename(filePath),
          meta: { queueDepth: queue.length },
        });

        tryDrain();
      }, config.debounceMs),
    );
  };

  const watcher = chokidar.watch(join(config.inputDir, "*.json"), {
    ignoreInitial: false,
    awaitWriteFinish: {
      stabilityThreshold: config.debounceMs,
      pollInterval: 100,
    },
  });

  watcher.on("add", (filePath) => enqueue(filePath));

  log.emit({
    event: DeckEvent.WATCHER_READY,
    state: DeckState.WATCHER_ACTIVE,
    meta: { inputDir: config.inputDir, maxConcurrency: effectiveMaxConcurrency },
  });

  await new Promise<void>((resolve) => {
    const shutdown = (): void => {
      if (shutdownRequested) return;
      shutdownRequested = true;

      for (const timer of debounceTimers.values()) clearTimeout(timer);
      debounceTimers.clear();
      for (const timer of retryTimers.values()) clearTimeout(timer);
      retryTimers.clear();
      queue.length = 0;

      log.emit({ event: DeckEvent.WATCHER_STOP, state: DeckState.WATCHER_STOPPING });

      void watcher.close().then(() => {
        log.emit({
          event: DeckEvent.WATCHER_STOPPED,
          state: DeckState.SERVICE_IDLE,
        });
        resolve();
      });
    };

    shutdownFn = shutdown;
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  });
}
