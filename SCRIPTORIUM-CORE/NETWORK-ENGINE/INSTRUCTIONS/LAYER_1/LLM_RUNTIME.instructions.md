# LLM Runtime — Constitución Técnica

## Estado

**Modo:** ASI MODE  
**Capa:** LAYER_1 — análisis técnico estricto  
**Paquete:** `@network-engine/llm-runtime`  
**Código:** `packages/llm-runtime`  
**Protocolo base:** [LAYER_0/LLM.instructions.md](../LAYER_0/LLM.instructions.md)  
**Análisis funcional:** [LAYER_3/LLM_RUNTIME.functional.md](../LAYER_3/LLM_RUNTIME.functional.md)  
**ADR:** [SPRINT01/ADR/003](../../SPRINT01/ADR/003-llm-provider-neutral-interface.md)

## Responsabilidad del paquete

`@network-engine/llm-runtime` es el runtime **neutral** del pipeline LLM (análogo a `mcp-runtime` para MCP).

No conoce OpenRouter, filesystem, chokidar ni Winston. Define contratos, estados, procesamiento de jobs y cola genérica; los edges inyectan transporte e I/O.

```text
LLMConversationJob (core)
  ↓
processConversationJob() + ModelResolver
  ↓
LLMProvider (implementado en edge-openrouter)
  ↓
LLMCompletionResult → appendAssistantMessage()
```

## Arquitectura de dependencias

| Dirección | Permitido | Prohibido |
| --- | --- | --- |
| `llm-runtime` → | `@network-engine/core`, `xstate` | `@openrouter/sdk`, `chokidar`, `winston`, `node:fs` |
| `edge-*` → | `llm-runtime`, `core` | — |
| `core` → | — | `llm-runtime`, cualquier `edge-*` |

## Archivos actuales

```text
packages/llm-runtime/src/
├── index.ts              # barril
├── provider.ts           # LLMProvider, ModelResolver, appendAssistantMessage
├── processor.ts          # processConversationJob()
├── states.ts             # DeckState, DeckEvent, DECK_TRANSITIONS (17)
├── pipeline-machine.ts   # pipelineMachine (XState 5)
├── queue.ts              # runConcurrentJobs()
├── log-emitter.ts        # LogEmitter (interface neutral)
├── job-session.ts        # JobSession (emit por job)
├── errors.ts             # JobSkippedError, OperatorQuitError
├── sampling.ts           # SamplingProvider + createSamplingProviderFromLLM
├── pipeline-machine.test.ts
└── queue.test.ts
```

## Interface `LLMProvider`

```ts
interface LLMRequestContext {
  emit(event, state, meta?, level?): Promise<void>;
  session?: JobSession;
}

interface LLMProvider {
  sendChat(job, model, context): Promise<LLMCompletionResult>;
  listModels?(): Promise<LLMModelInfo[]>;
}
```

Implementación de referencia: `createOpenRouterProvider()` en `@network-engine/edge-openrouter`.

## Processor

`processConversationJob(session, job, { provider, resolveModel })`:

1. Emite `JOB_START` → validación implícita (`CONVERSATION_LOADED`)
2. Detecta continuación de sesión (`SESSION_CONTINUE`)
3. `resolveModel()` — fallo → `outcome: "failed", failureReason: "model"`
4. `provider.sendChat()` — fallo → `failureReason: "llm"`
5. `appendAssistantMessage()` → `outcome: "completed", updatedJob`

Sin I/O de disco ni red directa.

## Cola

`runConcurrentJobs(items, { maxConcurrency, jobDelayMs, run })` — FIFO con workers paralelos y delay inter-job. Usado por `edge-llm-fs` para batch y watcher.

## Máquina XState

`pipelineMachine` se construye dinámicamente desde `DECK_TRANSITIONS`. Claves de estado: `deckStateKey()` convierte `service.booting` → `service_booting` (XState no admite puntos en keys).

Estados finales: `batch.done`, `job.failed`.

## `LogEmitter`

Interface neutral en `log-emitter.ts`. Implementación Winston solo en `edge-llm-fs` (`createWinstonLogEmitter`). Permite tests con `createNoopLogEmitter()`.

## `SamplingProvider` (puente MCP)

```ts
interface SamplingProvider {
  sample(request: SamplingRequest): Promise<SamplingResult>;
}

createSamplingProviderFromLLM(provider, defaultModel): SamplingProvider
```

Stub para conectar `DomainContract.sampling` → `LLMProvider` en sprints posteriores. Ver [ECOSYSTEM.md](ECOSYSTEM.md) § Sampling ↔ LLM.

## Regla de oro

```text
El runtime no conoce OpenRouter, filesystem ni stdin.
El model picker interactivo vive en apps/catalog/deck (U3).
```

## Checklist técnico de merge

□ `llm-runtime` no importa `@openrouter/sdk`, `chokidar` ni `winston`.

□ Ningún paquete `core` importa `llm-runtime`.

□ Nuevos adapters LLM implementan `LLMProvider` en `edge-*`, no en `llm-runtime`.

□ `bun run typecheck` y `bun test packages/llm-runtime` pasan.

SPDX: `GPL-3.0-or-later` — Animus Iocandi layer: see `LICENSE-ANIMUS-IOCATI.md`.
