// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { setup } from "xstate";
import type { DeckEventType, DeckStateType } from "./states.ts";
import { DECK_TRANSITIONS, DeckState } from "./states.ts";

export interface PipelineContext {
  lastEvent?: DeckEventType;
}

export type PipelineMachineEvent = { type: DeckEventType };

/** XState state keys cannot contain dots — map deck vocabulary to flat keys. */
export function deckStateKey(state: DeckStateType): string {
  return state.replace(/\./g, "_");
}

const DECK_STATE_BY_KEY = new Map(
  Object.values(DeckState).map((state) => [deckStateKey(state), state]),
);

function buildPipelineStates(): Record<
  string,
  {
    on?: Record<string, { target: string }>;
    type?: "final";
  }
> {
  const states = new Map<
    DeckStateType,
    {
      on?: Record<string, { target: string }>;
      type?: "final";
    }
  >();

  for (const state of Object.values(DeckState)) {
    states.set(state, {});
  }

  for (const transition of DECK_TRANSITIONS) {
    const fromList = Array.isArray(transition.from)
      ? transition.from
      : [transition.from];
    for (const from of fromList) {
      const node = states.get(from)!;
      node.on ??= {};
      node.on[transition.event] = { target: deckStateKey(transition.to) };
    }
  }

  states.get(DeckState.BATCH_DONE)!.type = "final";
  states.get(DeckState.JOB_FAILED)!.type = "final";

  const result: Record<
    string,
    {
      on?: Record<string, { target: string }>;
      type?: "final";
    }
  > = {};

  for (const [deckState, node] of states) {
    result[deckStateKey(deckState)] = node;
  }

  return result;
}

export const pipelineMachine = setup({
  types: {
    context: {} as PipelineContext,
    events: {} as PipelineMachineEvent,
  },
}).createMachine({
  id: "llm-pipeline",
  initial: deckStateKey(DeckState.SERVICE_BOOTING),
  context: {},
  states: buildPipelineStates(),
});

export function stateValueToString(value: unknown): DeckStateType | undefined {
  if (typeof value !== "string") return undefined;
  return DECK_STATE_BY_KEY.get(value);
}

export function deckStateFromSnapshot(snapshot: {
  value: unknown;
}): DeckStateType | undefined {
  if (typeof snapshot.value !== "string") return undefined;
  return DECK_STATE_BY_KEY.get(snapshot.value);
}
