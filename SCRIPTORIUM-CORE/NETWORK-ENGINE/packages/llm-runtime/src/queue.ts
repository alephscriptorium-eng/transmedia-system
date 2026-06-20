// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type RunConcurrentJobsOptions<T> = {
  maxConcurrency: number;
  jobDelayMs: number;
  run: (item: T, index: number) => Promise<void>;
};

export async function runConcurrentJobs<T>(
  items: readonly T[],
  options: RunConcurrentJobsOptions<T>,
): Promise<void> {
  const { maxConcurrency, jobDelayMs, run } = options;

  if (maxConcurrency <= 1) {
    for (let i = 0; i < items.length; i++) {
      if (jobDelayMs > 0) await sleep(jobDelayMs);
      await run(items[i]!, i);
    }
    return;
  }

  let nextIndex = 0;

  const worker = async (): Promise<void> => {
    while (true) {
      const i = nextIndex++;
      if (i >= items.length) break;
      if (jobDelayMs > 0) await sleep(jobDelayMs);
      await run(items[i]!, i);
    }
  };

  const workerCount = Math.min(maxConcurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
}
