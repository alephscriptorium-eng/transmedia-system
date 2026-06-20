// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md

import { deckDescriptor } from "./index.ts";

const config = await deckDescriptor.provideConfig();
await deckDescriptor.app.init(config);
await deckDescriptor.app.run();
