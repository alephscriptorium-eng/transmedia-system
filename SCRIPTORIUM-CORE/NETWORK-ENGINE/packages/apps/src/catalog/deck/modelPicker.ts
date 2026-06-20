// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import type { LLMModelInfo } from "@network-engine/core";
import type { JobSession } from "@network-engine/llm-runtime";
import { DeckEvent, DeckState } from "@network-engine/llm-runtime";

const PAGE_SIZE = 30;

function formatPrice(usdPerMillion: number): string {
  if (usdPerMillion === 0) return "free";
  return `$${usdPerMillion.toFixed(4)}`;
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 3)}...` : value;
}

function printModels(models: LLMModelInfo[], session: JobSession): void {
  session.interactive("\nAvailable models (sorted by cost, low → high):\n");
  session.interactive(
    `${"#".padStart(4)}  ${"ID".padEnd(40)}  ${"Name".padEnd(30)}  ${"Prompt $/1M".padStart(12)}  ${"Completion $/1M".padStart(15)}`,
  );
  session.interactive("-".repeat(110));

  models.forEach((model, index) => {
    const num = index + 1;
    session.interactive(
      `${String(num).padStart(4)}  ${truncate(model.id, 40).padEnd(40)}  ${truncate(model.name, 30).padEnd(30)}  ${formatPrice(model.pricing.prompt).padStart(12)}  ${formatPrice(model.pricing.completion).padStart(15)}`,
    );
  });
}

export interface ModelPickerOptions {
  defaultModel?: string;
  listModels: () => Promise<{ models: LLMModelInfo[]; totalCount: number }>;
  assertModelAllowed: (modelId: string, catalog: LLMModelInfo[]) => void;
}

export async function pickModel(
  session: JobSession,
  options: ModelPickerOptions,
): Promise<string> {
  const { models: allModels, totalCount } = await options.listModels();

  if (options.defaultModel) {
    options.assertModelAllowed(options.defaultModel, allModels);
    session.interactive(`Using DEFAULT_MODEL: ${options.defaultModel}`);
    return options.defaultModel;
  }

  let visibleCount = Math.min(PAGE_SIZE, allModels.length);
  const rl = readline.createInterface({ input, output });

  try {
    while (true) {
      if (totalCount > allModels.length) {
        session.interactive(
          `\nShowing ${allModels.length} models (filtered from ${totalCount})\n`,
        );
      }

      const page = allModels.slice(0, visibleCount);
      printModels(page, session);

      const hasMore = allModels.length > visibleCount;
      if (hasMore) {
        session.interactive(
          `\n${visibleCount + 1}. ver más (${allModels.length - visibleCount} more models)`,
        );
      }

      const answer = (
        await rl.question("\nSelect model by number or enter model id: ")
      ).trim();
      session.interactive(`> ${answer}`);

      if (hasMore && answer === String(visibleCount + 1)) {
        visibleCount = Math.min(visibleCount + PAGE_SIZE, allModels.length);
        continue;
      }

      const asNumber = Number(answer);
      if (Number.isInteger(asNumber) && asNumber >= 1 && asNumber <= visibleCount) {
        return allModels[asNumber - 1]!.id;
      }

      const byId = allModels.find((model) => model.id === answer);
      if (byId) return byId.id;

      session.interactive("Invalid selection. Try again.\n");
    }
  } finally {
    rl.close();
  }
}

export function createModelResolver(options: ModelPickerOptions) {
  return async function resolveModel(
    job: import("@network-engine/core").LLMConversationJob,
    context: import("@network-engine/llm-runtime").LLMRequestContext,
  ): Promise<string> {
    if (job.meta?.pinnedModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(job.meta.pinnedModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: job.meta.pinnedModel,
        source: "pinnedModel",
      });
      return job.meta.pinnedModel;
    }

    if (job.meta?.lastModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(job.meta.lastModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: job.meta.lastModel,
        source: "lastModel",
      });
      return job.meta.lastModel;
    }

    if (options.defaultModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(options.defaultModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: options.defaultModel,
        source: "defaultModel",
      });
      return options.defaultModel;
    }

    await context.emit(DeckEvent.MODEL_PICK_START, DeckState.JOB_MODEL_SELECTING);
    throw new Error(
      "Interactive model picker requires JobSession — use createDeckModelResolver instead",
    );
  };
}

export function createDeckModelResolver(options: ModelPickerOptions) {
  return async function resolveModel(
    job: import("@network-engine/core").LLMConversationJob,
    context: import("@network-engine/llm-runtime").LLMRequestContext,
  ): Promise<string> {
    if (job.meta?.pinnedModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(job.meta.pinnedModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: job.meta.pinnedModel,
        source: "pinnedModel",
      });
      return job.meta.pinnedModel;
    }

    if (job.meta?.lastModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(job.meta.lastModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: job.meta.lastModel,
        source: "lastModel",
      });
      return job.meta.lastModel;
    }

    if (options.defaultModel) {
      const { models: catalog } = await options.listModels();
      options.assertModelAllowed(options.defaultModel, catalog);
      await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
        model: options.defaultModel,
        source: "defaultModel",
      });
      return options.defaultModel;
    }

    const session = context.session;
    if (!session) {
      throw new Error("No active JobSession for interactive model picker");
    }

    await context.emit(DeckEvent.MODEL_PICK_START, DeckState.JOB_MODEL_SELECTING);
    const model = await pickModel(session, options);
    await context.emit(DeckEvent.MODEL_PICKED, DeckState.JOB_MODEL_SELECTED, {
      model,
      source: "picker",
    });
    return model;
  };
}
