import { describe, expect, test } from "bun:test";
import { runConcurrentJobs } from "./queue.ts";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("runConcurrentJobs", () => {
  test("runs serially when maxConcurrency is 1", async () => {
    const order: number[] = [];

    await runConcurrentJobs([0, 1, 2], {
      maxConcurrency: 1,
      jobDelayMs: 0,
      run: async (item) => {
        order.push(item);
      },
    });

    expect(order).toEqual([0, 1, 2]);
  });

  test("respects maxConcurrency", async () => {
    let active = 0;
    let peak = 0;

    await runConcurrentJobs([0, 1, 2, 3], {
      maxConcurrency: 2,
      jobDelayMs: 0,
      run: async () => {
        active++;
        peak = Math.max(peak, active);
        await sleep(30);
        active--;
      },
    });

    expect(peak).toBe(2);
  });
});

describe("isValidTransition", () => {
  test("accepts documented DECK transitions", async () => {
    const { isValidTransition, DeckEvent, DeckState } = await import("./states.ts");
    expect(
      isValidTransition(
        DeckState.JOB_QUEUED,
        DeckEvent.JOB_START,
        DeckState.JOB_PROCESSING,
      ),
    ).toBe(true);
  });
});
