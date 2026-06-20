import { describe, expect, test } from "bun:test";
import {
  computeRetryDelayMs,
  defaultRetryPolicy,
  isRetryableError,
  statusCodeOf,
} from "./retry.ts";
import { resolveOpenRouterSessionId } from "./sessionId.ts";

describe("isRetryableError", () => {
  test("429 is retryable", () => {
    expect(isRetryableError({ statusCode: 429 })).toBe(true);
  });

  test("500+ is retryable", () => {
    expect(isRetryableError({ status: 503 })).toBe(true);
  });

  test("402 is not retryable", () => {
    expect(isRetryableError({ statusCode: 402 })).toBe(false);
  });
});

describe("statusCodeOf", () => {
  test("reads statusCode or status", () => {
    expect(statusCodeOf({ statusCode: 429 })).toBe(429);
    expect(statusCodeOf({ status: 500 })).toBe(500);
  });
});

describe("computeRetryDelayMs", () => {
  test("respects Retry-After header in seconds", () => {
    const delay = computeRetryDelayMs(1, defaultRetryPolicy, {
      headers: { "retry-after": "2" },
    });
    expect(delay).toBe(2000);
  });
});

describe("resolveOpenRouterSessionId", () => {
  test("prefers meta.sessionId", () => {
    const resolved = resolveOpenRouterSessionId({
      messages: [{ role: "user", content: "x" }],
      meta: { sessionId: "stable-1", openrouterSessionId: "other" },
      id: "job-1",
    });
    expect(resolved.sessionId).toBe("stable-1");
    expect(resolved.synthetic).toBe(false);
  });

  test("generates uuid when no stable id", () => {
    const resolved = resolveOpenRouterSessionId({
      messages: [{ role: "user", content: "x" }],
    });
    expect(resolved.synthetic).toBe(true);
    expect(resolved.source).toBe("generated");
  });
});
