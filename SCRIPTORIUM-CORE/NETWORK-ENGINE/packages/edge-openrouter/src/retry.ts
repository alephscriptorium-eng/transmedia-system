// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

export interface RetryPolicyConfig {
  llmMaxRetries: number;
  llmRetryBaseMs: number;
  llmRetryMaxMs: number;
}

export const defaultRetryPolicy: RetryPolicyConfig = {
  llmMaxRetries: 4,
  llmRetryBaseMs: 1000,
  llmRetryMaxMs: 30_000,
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function statusCodeOf(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  return (
    (error as { statusCode?: number }).statusCode ??
    (error as { status?: number }).status
  );
}

export function isRetryableError(error: unknown): boolean {
  const status = statusCodeOf(error);
  return status === 429 || (typeof status === "number" && status >= 500);
}

function readRetryAfterHeader(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;

  const direct = (error as { retryAfter?: number | string }).retryAfter;
  if (typeof direct === "number" && Number.isFinite(direct)) {
    return direct >= 1000 ? direct : direct * 1000;
  }
  if (typeof direct === "string") {
    const seconds = Number(direct);
    if (Number.isFinite(seconds)) return seconds * 1000;
  }

  const headers = (error as { headers?: Record<string, string> }).headers;
  if (!headers) return undefined;

  const raw =
    headers["retry-after"] ??
    headers["Retry-After"] ??
    headers["x-ratelimit-reset-requests"];

  if (raw == null) return undefined;

  const asNumber = Number(raw);
  if (!Number.isFinite(asNumber)) return undefined;

  return asNumber < 600 ? asNumber * 1000 : asNumber;
}

export function computeRetryDelayMs(
  attempt: number,
  policy: RetryPolicyConfig,
  error?: unknown,
): number {
  const fromHeader = error ? readRetryAfterHeader(error) : undefined;
  if (fromHeader != null && fromHeader > 0) {
    return Math.min(fromHeader, policy.llmRetryMaxMs);
  }

  const exponential = Math.min(
    policy.llmRetryBaseMs * 2 ** Math.max(0, attempt - 1),
    policy.llmRetryMaxMs,
  );
  const jitter = Math.floor(Math.random() * exponential * 0.25);
  return exponential + jitter;
}

export interface RetryAttemptInfo {
  attempt: number;
  maxAttempts: number;
  statusCode?: number;
  delayMs: number;
  error: unknown;
}

export interface RetryHooks {
  onRetry?: (info: RetryAttemptInfo) => void | Promise<void>;
}

export async function withRetryableRequest<T>(
  fn: () => Promise<T>,
  policy: RetryPolicyConfig = defaultRetryPolicy,
  hooks: RetryHooks = {},
): Promise<{ result: T; retried: boolean }> {
  const maxAttempts = policy.llmMaxRetries;
  let retried = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await fn();
      return { result, retried };
    } catch (error) {
      if (!isRetryableError(error) || attempt >= maxAttempts) {
        throw error;
      }

      retried = true;
      const nextAttempt = attempt + 1;
      const delayMs = computeRetryDelayMs(attempt, policy, error);

      await hooks.onRetry?.({
        attempt: nextAttempt,
        maxAttempts,
        statusCode: statusCodeOf(error),
        delayMs,
        error,
      });

      await sleep(delayMs);
    }
  }

  throw new Error("withRetryableRequest: exhausted attempts without result");
}
