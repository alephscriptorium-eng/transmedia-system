// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { access, copyFile, rename, unlink } from "node:fs/promises";
import { basename, join } from "node:path";
import type { LLMConversationJob } from "@network-engine/core";
import type { JobSession } from "@network-engine/llm-runtime";
import { DeckEvent, DeckState } from "@network-engine/llm-runtime";
import { writeConversation } from "./conversations.ts";

export interface FsDirs {
  inputDir: string;
  outputDir: string;
  failedDir: string;
}

export interface MoveDirs {
  inputDir?: string;
  outputDir?: string;
  failedDir?: string;
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function timestampedName(filename: string): string {
  const base = basename(filename, ".json");
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  return `${base}-${ts}.json`;
}

export async function moveToOutput(
  inputPath: string,
  job: LLMConversationJob,
  session: JobSession,
  dirs: MoveDirs,
): Promise<string> {
  const outputDir = dirs.outputDir!;
  const filename = basename(inputPath);
  let outputPath = join(outputDir, filename);

  if (await fileExists(outputPath)) {
    const newName = timestampedName(filename);
    await session.emit(
      DeckEvent.OUTPUT_COLLISION,
      DeckState.JOB_WRITING_OUTPUT,
      { outputName: newName, existingName: filename },
      "warn",
    );
    outputPath = join(outputDir, newName);
  }

  const tempPath = `${outputPath}.tmp`;

  try {
    await writeConversation(tempPath, job);
    await rename(tempPath, outputPath);
    await unlink(inputPath);
  } catch (error) {
    try {
      await unlink(tempPath);
    } catch {
      // ignore cleanup errors
    }
    throw error;
  }

  return outputPath;
}

export async function moveToFailed(
  inputPath: string,
  session: JobSession,
  dirs: MoveDirs,
): Promise<string> {
  const failedDir = dirs.failedDir!;
  const filename = basename(inputPath);
  let failedPath = join(failedDir, filename);

  if (await fileExists(failedPath)) {
    const newName = timestampedName(filename);
    await session.emit(
      DeckEvent.JOB_QUARANTINED,
      DeckState.JOB_FAILED,
      { failedName: newName, existingName: filename },
      "warn",
    );
    failedPath = join(failedDir, newName);
  }

  await copyFile(inputPath, failedPath);
  await unlink(inputPath);

  await session.emit(DeckEvent.JOB_QUARANTINED, DeckState.JOB_FAILED, {
    failedPath,
    failedName: basename(failedPath),
  });

  return failedPath;
}
