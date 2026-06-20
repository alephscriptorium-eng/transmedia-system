// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import type { LLMConversationJob } from "@network-engine/core";
import { randomUUID } from "node:crypto";

export type SessionIdSource =
  | "sessionId"
  | "openrouterSessionId"
  | "jobId"
  | "generated";

export interface ResolvedSessionId {
  sessionId: string;
  source: SessionIdSource;
  synthetic: boolean;
}

export function resolveOpenRouterSessionId(
  job: LLMConversationJob,
): ResolvedSessionId {
  const sessionId = job.meta?.sessionId?.trim();
  if (sessionId) {
    return { sessionId, source: "sessionId", synthetic: false };
  }

  const openrouterSessionId = job.meta?.openrouterSessionId?.trim();
  if (openrouterSessionId) {
    return {
      sessionId: openrouterSessionId,
      source: "openrouterSessionId",
      synthetic: false,
    };
  }

  const jobId = job.id?.trim();
  if (jobId) {
    return { sessionId: jobId, source: "jobId", synthetic: false };
  }

  return {
    sessionId: randomUUID(),
    source: "generated",
    synthetic: true,
  };
}
