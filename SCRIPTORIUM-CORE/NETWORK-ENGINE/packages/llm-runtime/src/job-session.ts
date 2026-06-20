// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { basename } from "node:path";
import { randomUUID } from "node:crypto";
import type { DeckEventType, DeckStateType } from "./states.ts";
import type { LogEmitter, LogLevel } from "./log-emitter.ts";
import { JobSkippedError, OperatorQuitError } from "./errors.ts";

export class JobSession {
  readonly id: string;
  readonly filePath: string;
  readonly fileName: string;
  readonly startedAt: number;
  private phaseStartedAt: number;
  private currentState: DeckStateType;
  private readonly log: LogEmitter;

  constructor(filePath: string, initialState: DeckStateType, log: LogEmitter) {
    this.id = randomUUID().slice(0, 8);
    this.filePath = filePath;
    this.fileName = basename(filePath);
    this.startedAt = Date.now();
    this.phaseStartedAt = this.startedAt;
    this.currentState = initialState;
    this.log = log;
  }

  get state(): DeckStateType {
    return this.currentState;
  }

  elapsed(): number {
    return Date.now() - this.startedAt;
  }

  phaseElapsed(): number {
    return Date.now() - this.phaseStartedAt;
  }

  async emit(
    event: DeckEventType,
    nextState: DeckStateType,
    meta: Record<string, unknown> = {},
    level: LogLevel = "info",
  ): Promise<void> {
    this.currentState = nextState;
    this.phaseStartedAt = Date.now();

    const action = await (this.log.emitAndConfirm ?? this.defaultConfirm).call(
      this.log,
      {
        event,
        state: nextState,
        level,
        jobId: this.id,
        file: this.filePath,
        fileName: this.fileName,
        elapsedMs: this.elapsed(),
        phaseElapsedMs: this.phaseElapsed(),
        meta,
      },
    );

    if (action === "skip") {
      throw new JobSkippedError();
    }
    if (action === "quit") {
      throw new OperatorQuitError();
    }
  }

  interactive(line: string): void {
    this.log.interactive?.(line);
  }

  private async defaultConfirm(): Promise<"continue"> {
    this.log.emit({
      event: "OPERATOR_CONFIRM" as DeckEventType,
      state: this.currentState,
    });
    return "continue";
  }
}
