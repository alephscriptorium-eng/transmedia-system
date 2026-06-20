// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { hasStableSessionId } from "@network-engine/core";
import type {
  ChatMessage,
  ChatUsage,
  LLMConversationJob,
  MessageRole,
} from "@network-engine/core";

const VALID_ROLES = new Set<MessageRole>(["system", "user", "assistant"]);

export class ConversationValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConversationValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateMessage(msg: unknown, index: number): ChatMessage {
  if (!isRecord(msg)) {
    throw new ConversationValidationError(
      `Message at index ${index} must be an object`,
    );
  }

  const role = msg.role;
  const content = msg.content;

  if (typeof role !== "string" || !VALID_ROLES.has(role as MessageRole)) {
    throw new ConversationValidationError(
      `Message at index ${index}: role must be system, user, or assistant`,
    );
  }

  if (typeof content !== "string") {
    throw new ConversationValidationError(
      `Message at index ${index}: content must be a string`,
    );
  }

  return { role: role as MessageRole, content };
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function optionalBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function parseTokenUsage(value: unknown): ChatUsage | undefined {
  if (!isRecord(value)) return undefined;
  return {
    prompt_tokens: optionalNumber(value.prompt_tokens),
    completion_tokens: optionalNumber(value.completion_tokens),
    total_tokens: optionalNumber(value.total_tokens),
    cached_tokens: optionalNumber(value.cached_tokens),
    cache_write_tokens: optionalNumber(value.cache_write_tokens),
  };
}

const KNOWN_META_KEYS = new Set([
  "createdAt",
  "lastModel",
  "pinnedModel",
  "processedAt",
  "usage",
  "sessionId",
  "turn",
  "openrouterSessionId",
  "lastResponseId",
  "compressContext",
  "enableCache",
]);

function passthroughMetaValue(
  value: unknown,
): string | number | boolean | null | undefined {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  return undefined;
}

function parseMeta(data: Record<string, unknown>): LLMConversationJob["meta"] {
  const meta: LLMConversationJob["meta"] = {
    createdAt: optionalString(data.createdAt),
    lastModel:
      data.lastModel === null || typeof data.lastModel === "string"
        ? data.lastModel
        : undefined,
    pinnedModel: optionalString(data.pinnedModel),
    processedAt: optionalString(data.processedAt),
    usage: parseTokenUsage(data.usage),
    sessionId: optionalString(data.sessionId),
    turn: optionalNumber(data.turn),
    openrouterSessionId: optionalString(data.openrouterSessionId),
    lastResponseId: optionalString(data.lastResponseId),
    compressContext: optionalBoolean(data.compressContext),
    enableCache: optionalBoolean(data.enableCache),
  };

  for (const [key, value] of Object.entries(data)) {
    if (KNOWN_META_KEYS.has(key)) continue;
    const passthrough = passthroughMetaValue(value);
    if (passthrough !== undefined) {
      meta[key] = passthrough;
    }
  }

  return meta;
}

export function validateConversation(data: unknown): LLMConversationJob {
  if (!isRecord(data)) {
    throw new ConversationValidationError("Conversation must be a JSON object");
  }

  if (!Array.isArray(data.messages) || data.messages.length === 0) {
    throw new ConversationValidationError(
      "Conversation must have a non-empty messages array",
    );
  }

  const messages = data.messages.map((msg, i) => validateMessage(msg, i));
  const lastMessage = messages[messages.length - 1]!;

  if (lastMessage.role !== "user") {
    throw new ConversationValidationError(
      `Last message must be from user (got "${lastMessage.role}")`,
    );
  }

  const job: LLMConversationJob = { messages };

  if (typeof data.id === "string") {
    job.id = data.id;
  }

  if (isRecord(data.meta)) {
    job.meta = parseMeta(data.meta);
  }

  if (job.meta?.compressContext === true && !hasStableSessionId(job)) {
    throw new ConversationValidationError(
      "compressContext=true requires meta.sessionId, meta.openrouterSessionId, or top-level id",
    );
  }

  return job;
}

export async function loadConversation(
  filePath: string,
): Promise<LLMConversationJob> {
  const raw = await readFile(filePath, "utf-8");
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ConversationValidationError(
      `Invalid JSON in ${basename(filePath)}`,
    );
  }

  return validateConversation(parsed);
}

export async function writeConversation(
  filePath: string,
  job: LLMConversationJob,
): Promise<void> {
  const content = JSON.stringify(job, null, 2) + "\n";
  await writeFile(filePath, content, "utf-8");
}
