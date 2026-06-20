// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { OpenRouter } from "@openrouter/sdk";

export interface OpenRouterClientConfig {
  apiKey: string;
}

let clientInstance: OpenRouter | null = null;
let clientApiKey: string | null = null;

export function getOpenRouterClient(config: OpenRouterClientConfig): OpenRouter {
  if (!clientInstance || clientApiKey !== config.apiKey) {
    clientInstance = new OpenRouter({ apiKey: config.apiKey });
    clientApiKey = config.apiKey;
  }
  return clientInstance;
}

export function resetOpenRouterClient(): void {
  clientInstance = null;
  clientApiKey = null;
}

const BASE_URL = "https://openrouter.ai/api/v1";

export async function openRouterFetch<T>(
  config: OpenRouterClientConfig,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `OpenRouter API error ${response.status}: ${body || response.statusText}`,
    );
  }

  return response.json() as Promise<T>;
}

export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
