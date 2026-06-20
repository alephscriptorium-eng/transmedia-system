// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

/**
 * DECK state machine vocabulary — aligned with XState service definition.
 * States = nodes; events = transitions; guards live in callers until wired.
 */

export const DeckState = {
  SERVICE_BOOTING: "service.booting",
  SERVICE_IDLE: "service.idle",
  BATCH_RUNNING: "batch.running",
  BATCH_DONE: "batch.done",
  WATCHER_STARTING: "watcher.starting",
  WATCHER_ACTIVE: "watcher.active",
  WATCHER_STOPPING: "watcher.stopping",
  JOB_DETECTED: "job.detected",
  JOB_DEBOUNCING: "job.debouncing",
  JOB_QUEUED: "job.queued",
  JOB_PROCESSING: "job.processing",
  JOB_VALIDATING: "job.validating",
  JOB_VALIDATED: "job.validated",
  JOB_MODEL_SELECTING: "job.model_selecting",
  JOB_MODEL_SELECTED: "job.model_selected",
  JOB_LLM_REQUESTING: "job.llm_requesting",
  JOB_LLM_RETRYING: "job.llm_retrying",
  JOB_LLM_RECEIVED: "job.llm_received",
  JOB_WRITING_OUTPUT: "job.writing_output",
  JOB_COMPLETED: "job.completed",
  JOB_FAILED: "job.failed",
} as const;

export type DeckStateType = (typeof DeckState)[keyof typeof DeckState];

export const DeckEvent = {
  SERVICE_START: "SERVICE_START",
  SERVICE_READY: "SERVICE_READY",
  BATCH_START: "BATCH_START",
  BATCH_EMPTY: "BATCH_EMPTY",
  BATCH_COMPLETE: "BATCH_COMPLETE",
  WATCHER_START: "WATCHER_START",
  WATCHER_READY: "WATCHER_READY",
  WATCHER_HEARTBEAT: "WATCHER_HEARTBEAT",
  WATCHER_STOP: "WATCHER_STOP",
  WATCHER_STOPPED: "WATCHER_STOPPED",
  FILE_DETECTED: "FILE_DETECTED",
  FILE_DEBOUNCE_START: "FILE_DEBOUNCE_START",
  FILE_STABLE: "FILE_STABLE",
  JOB_ENQUEUED: "JOB_ENQUEUED",
  JOB_DEQUEUED: "JOB_DEQUEUED",
  JOB_START: "JOB_START",
  VALIDATION_START: "VALIDATION_START",
  CONVERSATION_LOADED: "CONVERSATION_LOADED",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  MODEL_PICK_START: "MODEL_PICK_START",
  MODEL_PICKED: "MODEL_PICKED",
  MODEL_PICK_FAILED: "MODEL_PICK_FAILED",
  LLM_REQUEST_START: "LLM_REQUEST_START",
  LLM_REQUEST_RETRY: "LLM_REQUEST_RETRY",
  LLM_RESPONSE: "LLM_RESPONSE",
  LLM_FAILED: "LLM_FAILED",
  SESSION_CONTINUE: "SESSION_CONTINUE",
  CACHE_HIT: "CACHE_HIT",
  CONTEXT_COMPRESSED: "CONTEXT_COMPRESSED",
  OUTPUT_WRITE_START: "OUTPUT_WRITE_START",
  OUTPUT_COLLISION: "OUTPUT_COLLISION",
  OUTPUT_WRITTEN: "OUTPUT_WRITTEN",
  OUTPUT_WRITE_FAILED: "OUTPUT_WRITE_FAILED",
  JOB_DONE: "JOB_DONE",
  JOB_ABORT: "JOB_ABORT",
  JOB_QUARANTINED: "JOB_QUARANTINED",
  JOB_RETRY_SCHEDULED: "JOB_RETRY_SCHEDULED",
  OPERATOR_CONFIRM: "OPERATOR_CONFIRM",
  OPERATOR_SKIPPED: "OPERATOR_SKIPPED",
  OPERATOR_QUIT: "OPERATOR_QUIT",
  CONFIG_ERROR: "CONFIG_ERROR",
} as const;

export type DeckEventType = (typeof DeckEvent)[keyof typeof DeckEvent];

/** Documented transitions for XState machine wiring. */
export const DECK_TRANSITIONS: ReadonlyArray<{
  event: DeckEventType;
  from: DeckStateType | DeckStateType[];
  to: DeckStateType;
}> = [
  { event: DeckEvent.SERVICE_START, from: DeckState.SERVICE_BOOTING, to: DeckState.SERVICE_IDLE },
  { event: DeckEvent.WATCHER_START, from: DeckState.SERVICE_IDLE, to: DeckState.WATCHER_STARTING },
  { event: DeckEvent.WATCHER_READY, from: DeckState.WATCHER_STARTING, to: DeckState.WATCHER_ACTIVE },
  { event: DeckEvent.WATCHER_HEARTBEAT, from: DeckState.WATCHER_ACTIVE, to: DeckState.WATCHER_ACTIVE },
  { event: DeckEvent.WATCHER_STOP, from: DeckState.WATCHER_ACTIVE, to: DeckState.WATCHER_STOPPING },
  { event: DeckEvent.FILE_DETECTED, from: DeckState.WATCHER_ACTIVE, to: DeckState.JOB_DETECTED },
  { event: DeckEvent.FILE_DEBOUNCE_START, from: DeckState.JOB_DETECTED, to: DeckState.JOB_DEBOUNCING },
  { event: DeckEvent.FILE_STABLE, from: DeckState.JOB_DEBOUNCING, to: DeckState.JOB_QUEUED },
  { event: DeckEvent.JOB_ENQUEUED, from: DeckState.JOB_QUEUED, to: DeckState.JOB_QUEUED },
  { event: DeckEvent.JOB_START, from: DeckState.JOB_QUEUED, to: DeckState.JOB_PROCESSING },
  { event: DeckEvent.CONVERSATION_LOADED, from: DeckState.JOB_VALIDATING, to: DeckState.JOB_VALIDATED },
  { event: DeckEvent.VALIDATION_FAILED, from: DeckState.JOB_VALIDATING, to: DeckState.JOB_FAILED },
  { event: DeckEvent.MODEL_PICKED, from: DeckState.JOB_MODEL_SELECTING, to: DeckState.JOB_MODEL_SELECTED },
  { event: DeckEvent.LLM_REQUEST_START, from: DeckState.JOB_MODEL_SELECTED, to: DeckState.JOB_LLM_REQUESTING },
  { event: DeckEvent.LLM_REQUEST_RETRY, from: DeckState.JOB_LLM_REQUESTING, to: DeckState.JOB_LLM_RETRYING },
  { event: DeckEvent.LLM_RESPONSE, from: DeckState.JOB_LLM_REQUESTING, to: DeckState.JOB_LLM_RECEIVED },
  { event: DeckEvent.OUTPUT_WRITTEN, from: DeckState.JOB_WRITING_OUTPUT, to: DeckState.JOB_COMPLETED },
  { event: DeckEvent.JOB_DONE, from: DeckState.JOB_COMPLETED, to: DeckState.WATCHER_ACTIVE },
  { event: DeckEvent.BATCH_START, from: DeckState.SERVICE_IDLE, to: DeckState.BATCH_RUNNING },
  { event: DeckEvent.BATCH_COMPLETE, from: DeckState.BATCH_RUNNING, to: DeckState.BATCH_DONE },
];

export function isValidTransition(
  from: DeckStateType,
  event: DeckEventType,
  to: DeckStateType,
): boolean {
  return DECK_TRANSITIONS.some((t) => {
    if (t.event !== event || t.to !== to) return false;
    const sources = Array.isArray(t.from) ? t.from : [t.from];
    return sources.includes(from);
  });
}
