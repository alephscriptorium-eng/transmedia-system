// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

export class JobSkippedError extends Error {
  constructor(message = "Job skipped by operator") {
    super(message);
    this.name = "JobSkippedError";
  }
}

export class OperatorQuitError extends Error {
  constructor(message = "Operator requested shutdown") {
    super(message);
    this.name = "OperatorQuitError";
  }
}
