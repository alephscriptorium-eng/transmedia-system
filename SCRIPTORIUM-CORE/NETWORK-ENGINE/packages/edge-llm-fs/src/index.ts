// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMProvider, LogEmitter, ModelResolver } from "@network-engine/llm-runtime";
import { processBatch } from "./batch.ts";
import type { FsTransportConfig } from "./config.ts";
import { ensureFsDirectories } from "./config.ts";
import { createWinstonLogEmitter } from "./logger.ts";
import { startWatcher } from "./watcher.ts";

export interface FileSystemLLMTransport {
  runBatch(): Promise<void>;
  runWatch(): Promise<void>;
}

export interface CreateFileSystemLLMTransportOptions {
  provider: LLMProvider;
  resolveModel: ModelResolver;
  config: FsTransportConfig;
  log?: LogEmitter;
}

export function createFileSystemLLMTransport(
  options: CreateFileSystemLLMTransportOptions,
): FileSystemLLMTransport {
  const log = options.log ?? createWinstonLogEmitter(options.config);
  ensureFsDirectories(options.config);

  const deps = {
    provider: options.provider,
    resolveModel: options.resolveModel,
    log,
    config: options.config,
  };

  return {
    async runBatch() {
      await processBatch(deps);
    },
    async runWatch() {
      await startWatcher(deps);
    },
  };
}

export * from "./config.ts";
export * from "./conversations.ts";
export * from "./move.ts";
export * from "./logger.ts";
export * from "./processor.ts";
export * from "./batch.ts";
export * from "./watcher.ts";
