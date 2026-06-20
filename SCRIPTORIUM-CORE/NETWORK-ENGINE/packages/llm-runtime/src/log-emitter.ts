// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { DeckEventType, DeckStateType } from "./states.ts";

export type LogLevel = "error" | "warn" | "info" | "verbose" | "debug";

export interface LogEmitParams {
  event: DeckEventType;
  state: DeckStateType;
  level?: LogLevel;
  message?: string;
  jobId?: string;
  file?: string;
  fileName?: string;
  elapsedMs?: number;
  phaseElapsedMs?: number;
  meta?: Record<string, unknown>;
}

export type OperatorAction = "continue" | "skip" | "quit";

export interface LogEmitter {
  emit(params: LogEmitParams): void;
  emitAndConfirm?(params: LogEmitParams): Promise<OperatorAction>;
  interactive?(line: string): void;
  serviceUptimeMs?(): number;
  setServiceState?(state: DeckStateType): void;
  init?(): void;
  fatal?(message: string, meta?: Record<string, unknown>): never;
}

export function createNoopLogEmitter(): LogEmitter {
  return {
    emit() {},
    async emitAndConfirm() {
      return "continue";
    },
  };
}
