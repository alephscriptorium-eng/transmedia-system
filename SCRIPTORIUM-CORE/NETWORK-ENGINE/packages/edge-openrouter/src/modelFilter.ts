// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMModelInfo } from "@network-engine/core";

export class ModelFilterError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ModelFilterError";
  }
}

export interface ModelFilterConfig {
  modelsFreeOnly?: boolean;
  modelsMaxPromptPerM?: number;
  modelsMaxCompletionPerM?: number;
}

export function isModelAllowed(
  model: LLMModelInfo,
  config: ModelFilterConfig,
): boolean {
  if (config.modelsFreeOnly) {
    if (model.pricing.prompt !== 0 || model.pricing.completion !== 0) {
      return false;
    }
  }
  if (
    config.modelsMaxPromptPerM !== undefined &&
    model.pricing.prompt > config.modelsMaxPromptPerM
  ) {
    return false;
  }
  if (
    config.modelsMaxCompletionPerM !== undefined &&
    model.pricing.completion > config.modelsMaxCompletionPerM
  ) {
    return false;
  }
  return true;
}

export function applyModelFilter(
  models: LLMModelInfo[],
  config: ModelFilterConfig,
): LLMModelInfo[] {
  return models.filter((model) => isModelAllowed(model, config));
}

export function assertModelAllowedById(
  modelId: string,
  catalog: LLMModelInfo[],
): void {
  if (catalog.some((model) => model.id === modelId)) return;

  throw new ModelFilterError(
    `Model "${modelId}" is not available under current model filters.`,
  );
}
