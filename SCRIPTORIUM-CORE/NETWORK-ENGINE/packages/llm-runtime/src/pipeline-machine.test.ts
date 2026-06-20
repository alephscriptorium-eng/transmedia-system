// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { describe, expect, test } from "bun:test";
import { createActor } from "xstate";
import {
  DeckEvent,
  DeckState,
  DECK_TRANSITIONS,
  isValidTransition,
} from "./states.ts";
import { pipelineMachine, stateValueToString } from "./pipeline-machine.ts";

describe("DECK_TRANSITIONS", () => {
  test("documents at least 17 transitions", () => {
    expect(DECK_TRANSITIONS.length).toBeGreaterThanOrEqual(17);
  });

  test("validates known service start transition", () => {
    expect(
      isValidTransition(
        DeckState.SERVICE_BOOTING,
        DeckEvent.SERVICE_START,
        DeckState.SERVICE_IDLE,
      ),
    ).toBe(true);
  });
});

describe("pipelineMachine", () => {
  test("transitions from booting to idle on SERVICE_START", () => {
    const actor = createActor(pipelineMachine);
    actor.start();
    expect(stateValueToString(actor.getSnapshot().value)).toBe(
      DeckState.SERVICE_BOOTING,
    );

    actor.send({ type: DeckEvent.SERVICE_START });
    expect(stateValueToString(actor.getSnapshot().value)).toBe(
      DeckState.SERVICE_IDLE,
    );
  });

  test("transitions idle to watcher.starting on WATCHER_START", () => {
    const actor = createActor(pipelineMachine);
    actor.start();
    actor.send({ type: DeckEvent.SERVICE_START });
    actor.send({ type: DeckEvent.WATCHER_START });
    expect(stateValueToString(actor.getSnapshot().value)).toBe(
      DeckState.WATCHER_STARTING,
    );
  });
});
