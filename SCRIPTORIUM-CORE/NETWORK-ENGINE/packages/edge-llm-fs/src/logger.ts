// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import type {
  LogEmitter,
  LogEmitParams,
  LogLevel,
  OperatorAction,
} from "@network-engine/llm-runtime";
import type { DeckStateType } from "@network-engine/llm-runtime";
import type { FsTransportConfig } from "./config.ts";

export function createWinstonLogEmitter(config: FsTransportConfig): LogEmitter {
  const serviceStartedAt = Date.now();
  let serviceState: DeckStateType | undefined;

  const logger = winston.createLogger({
    level: config.logLevel,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
    ),
    transports: [
      new DailyRotateFile({
        dirname: config.logsDir,
        filename: "deck-%DATE%.log",
        datePattern: "YYYY-MM-DD",
        maxSize: config.logMaxSize,
        maxFiles: config.logMaxFiles,
      }),
      new winston.transports.Console({
        format: winston.format.simple(),
      }),
    ],
  });

  const emitter: LogEmitter = {
    init() {},
    serviceUptimeMs() {
      return Date.now() - serviceStartedAt;
    },
    setServiceState(state: DeckStateType) {
      serviceState = state;
    },
    emit(params: LogEmitParams) {
      const level = (params.level ?? "info") as LogLevel;
      logger.log(level, params.message ?? params.event, {
        event: params.event,
        state: params.state,
        serviceState,
        jobId: params.jobId,
        file: params.file,
        fileName: params.fileName,
        elapsedMs: params.elapsedMs,
        phaseElapsedMs: params.phaseElapsedMs,
        ...params.meta,
      });
    },
    async emitAndConfirm(params: LogEmitParams): Promise<OperatorAction> {
      emitter.emit(params);
      return "continue";
    },
    interactive(line: string) {
      logger.info(line.trim());
    },
    fatal(message: string, meta?: Record<string, unknown>): never {
      logger.error(message, meta);
      throw new Error(message);
    },
  };

  return emitter;
}
