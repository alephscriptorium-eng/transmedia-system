// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { App, AppStatus } from "@network-engine/core";
import { createAppId } from "@network-engine/core";
import {
  createOpenRouterProvider,
  assertModelAllowedById,
  listModelsForPicker,
  type ModelsConfig,
} from "@network-engine/edge-openrouter";
import {
  createDefaultFsConfig,
  createFileSystemLLMTransport,
  createWinstonLogEmitter,
  type FsTransportConfig,
} from "@network-engine/edge-llm-fs";
import { DeckEvent, DeckState } from "@network-engine/llm-runtime";
import { createDeckModelResolver } from "./modelPicker.ts";

export type DeckConfig = {
  apiKey: string;
  defaultModel?: string;
  watch: boolean;
  fs: FsTransportConfig;
  models: ModelsConfig;
  retry: {
    llmMaxRetries: number;
    llmRetryBaseMs: number;
    llmRetryMaxMs: number;
  };
};

export class DeckApp implements App<DeckConfig, "deck", "1.0.0"> {
  public readonly manifest = {
    id: createAppId("app_deck"),
    rawId: "deck" as const,
    name: "DECK — LLM Conversation Processor",
    version: "1.0.0" as const,
    description:
      "Filesystem-based multi-agent LLM conversation processor (migrated from cloud-router)",
  } satisfies App<DeckConfig, "deck", "1.0.0">["manifest"];

  public status: AppStatus = { state: "STOPPED" };

  private config?: DeckConfig;

  public init(config: DeckConfig): void {
    this.config = config;
    this.status = { state: "STOPPED" };
  }

  public async run(): Promise<void> {
    if (!this.config) throw new Error("DeckApp not initialized");

    const config = this.config;
    const log = createWinstonLogEmitter(config.fs);
    log.init?.();
    log.setServiceState?.(DeckState.SERVICE_BOOTING);

    log.emit({
      event: DeckEvent.SERVICE_START,
      state: DeckState.SERVICE_BOOTING,
      meta: { mode: config.watch ? "watch" : "batch" },
    });

    if (!config.apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY is required. Set it in environment or DeckConfig.",
      );
    }

    log.emit({
      event: DeckEvent.SERVICE_READY,
      state: DeckState.SERVICE_IDLE,
      meta: {
        maxConcurrency: config.fs.maxConcurrency,
        jobDelayMs: config.fs.jobDelayMs,
      },
    });

    const provider = createOpenRouterProvider({
      client: { apiKey: config.apiKey },
      retry: config.retry,
    });

    const listModels = () =>
      listModelsForPicker({ apiKey: config.apiKey }, config.models);

    const resolveModel = createDeckModelResolver({
      defaultModel: config.defaultModel,
      listModels,
      assertModelAllowed: assertModelAllowedById,
    });

    const transport = createFileSystemLLMTransport({
      provider,
      resolveModel,
      config: config.fs,
      log,
    });

    this.status = { state: "RUNNING", startedAt: Date.now() };

    try {
      if (config.watch) {
        await transport.runWatch();
      } else {
        await transport.runBatch();
      }
    } finally {
      this.status = { state: "STOPPED" };
    }
  }

  public isRunning(): this is DeckApp & {
    status: { state: "RUNNING" };
  } {
    return this.status.state === "RUNNING";
  }
}

export const deckApp = new DeckApp();
