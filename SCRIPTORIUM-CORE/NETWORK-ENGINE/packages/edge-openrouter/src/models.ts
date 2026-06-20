// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMModelInfo } from "@network-engine/core";
import type { OpenRouterClientConfig } from "./client.ts";
import { getOpenRouterClient } from "./client.ts";
import {
  applyModelFilter,
  ModelFilterError,
  type ModelFilterConfig,
} from "./modelFilter.ts";

function parsePricePerToken(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toPerMillion(usdPerToken: number): number {
  return usdPerToken * 1_000_000;
}

export interface ModelPickerCatalog {
  models: LLMModelInfo[];
  totalCount: number;
}

export interface ModelsConfig extends ModelFilterConfig {
  modelsCacheTtlMs?: number;
}

let cachedCatalog: ModelPickerCatalog | null = null;
let cachedAt = 0;

export function clearModelsCache(): void {
  cachedCatalog = null;
  cachedAt = 0;
}

export async function fetchModelsSortedByCost(
  clientConfig: OpenRouterClientConfig,
): Promise<LLMModelInfo[]> {
  const client = getOpenRouterClient(clientConfig);
  const response = await client.models.list({ sort: "pricing-low-to-high" });

  return response.data.map((model) => ({
    id: model.id,
    name: model.name,
    pricing: {
      prompt: toPerMillion(parsePricePerToken(model.pricing.prompt)),
      completion: toPerMillion(parsePricePerToken(model.pricing.completion)),
    },
  }));
}

export async function listModelsForPicker(
  clientConfig: OpenRouterClientConfig,
  config: ModelsConfig = {},
): Promise<ModelPickerCatalog> {
  const now = Date.now();
  const ttl = config.modelsCacheTtlMs ?? 300_000;

  if (ttl > 0 && cachedCatalog && now - cachedAt < ttl) {
    return cachedCatalog;
  }

  const allModels = await fetchModelsSortedByCost(clientConfig);
  const models = applyModelFilter(allModels, config);

  if (models.length === 0) {
    throw new ModelFilterError(
      "No OpenRouter models match the current MODELS_* filters.",
    );
  }

  const catalog = { models, totalCount: allModels.length };
  if (ttl > 0) {
    cachedCatalog = catalog;
    cachedAt = now;
  }

  return catalog;
}
