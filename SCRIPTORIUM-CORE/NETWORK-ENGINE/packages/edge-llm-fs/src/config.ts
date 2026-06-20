// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { FsDirs } from "./move.ts";

export interface FsTransportConfig extends FsDirs {
  debounceMs: number;
  maxConcurrency: number;
  jobDelayMs: number;
  failedJobRetryMs: number;
  shutdownDrainTimeoutMs: number;
  heartbeatIntervalMs: number;
  operatorConfirmSteps: boolean;
  logLevel: string;
  logsDir: string;
  logMaxSize: string;
  logMaxFiles: string;
}

export function createDefaultFsConfig(cwd = process.cwd()): FsTransportConfig {
  const maxConcurrencyRaw = Math.max(1, Number(process.env.MAX_CONCURRENCY ?? 1));
  return {
    inputDir: resolve(cwd, process.env.INPUT_DIR ?? "./input"),
    outputDir: resolve(cwd, process.env.OUTPUT_DIR ?? "./output"),
    failedDir: resolve(cwd, process.env.FAILED_DIR ?? "./failed"),
    logsDir: resolve(cwd, process.env.LOGS_DIR ?? "./logs"),
    debounceMs: Number(process.env.FILE_DEBOUNCE_MS ?? 300),
    maxConcurrency: maxConcurrencyRaw,
    jobDelayMs: Math.max(0, Number(process.env.JOB_DELAY_MS ?? 0)),
    failedJobRetryMs: Math.max(
      1000,
      Number(process.env.FAILED_JOB_RETRY_MS ?? 30_000),
    ),
    shutdownDrainTimeoutMs: Math.max(
      0,
      Number(process.env.SHUTDOWN_DRAIN_TIMEOUT_MS ?? 60_000),
    ),
    heartbeatIntervalMs: Number(process.env.HEARTBEAT_INTERVAL_MS ?? 30_000),
    operatorConfirmSteps: process.env.OPERATOR_CONFIRM_STEPS === "true",
    logLevel: process.env.LOG_LEVEL ?? "info",
    logMaxSize: process.env.LOG_MAX_SIZE ?? "10m",
    logMaxFiles: process.env.LOG_MAX_FILES ?? "14d",
  };
}

export function getEffectiveMaxConcurrency(config: FsTransportConfig): number {
  if (config.operatorConfirmSteps && config.maxConcurrency > 1) {
    return 1;
  }
  return config.maxConcurrency;
}

export function ensureFsDirectories(config: FsTransportConfig): void {
  mkdirSync(config.inputDir, { recursive: true });
  mkdirSync(config.outputDir, { recursive: true });
  mkdirSync(config.failedDir, { recursive: true });
  mkdirSync(config.logsDir, { recursive: true });
}
