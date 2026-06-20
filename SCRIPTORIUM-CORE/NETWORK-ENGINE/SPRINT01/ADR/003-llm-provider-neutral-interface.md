# ADR-003 — LLMProvider como interfaz neutral de acceso a LLMs

**Estado:** aceptado  
**Fecha:** 2026-06-20  
**Contexto:** [`DOSSIERS/cloud-router-integration-plan.md`](../../DOSSIERS/cloud-router-integration-plan.md) · programa S02-DECK (MT-1, MT-5)  
**ADR monorepo:** [`ADR/0010-llm-provider-neutral-interface.md`](../../ADR/0010-llm-provider-neutral-interface.md)

---

## Problema

Cloud Router (DECK) acoplaba tipos de conversación, pipeline, OpenRouter y filesystem en un solo paquete. Network-Engine exige separación por capas sin violar `core ↛ llm-runtime/edges`.

DECK ya documentaba `DECK_TRANSITIONS` como vocabulario XState — la migración es convergencia, no port ciego.

---

## Decisión

1. Tipos puros (`ChatMessage`, `LLMConversationJob`, `LLMTokenUsage`, `LLMCompletionResult`) en `@network-engine/core` (`llm-types.ts`) — contrato agnóstico, sin dependencias (U1).
2. Contrato `LLMProvider`, `processConversationJob()`, cola (`runConcurrentJobs`), `LogEmitter` y máquina XState (`DECK_TRANSITIONS` → `pipelineMachine`) en `@network-engine/llm-runtime`.
3. Adapter OpenRouter en `@network-engine/edge-openrouter` (`createOpenRouterProvider`).
4. Transporte filesystem en `@network-engine/edge-llm-fs` (`createFileSystemLLMTransport`).
5. `modelPicker` (stdin interactivo) en `apps/catalog/deck`, no en edges (U3).
6. `SamplingProvider` + `createSamplingProviderFromLLM()` en `llm-runtime` como puente futuro al ecosistema MCP (Fase 4 dossier).
7. `LLMProvider` diseñado con extensibilidad para Responses API; implementación diferida (U6).

---

## Consecuencias

- `core` no importa `llm-runtime` ni `edge-*`.
- `llm-runtime` no importa `@openrouter/sdk`, `chokidar` ni Winston (U4: `LogEmitter` neutral).
- `edge-openrouter` no es importado por `core`, `llm-runtime` ni otros `edge-*`.
- Código migrado desde `cloud-router/` conserva obligaciones GPL-3.0 + capa Animus Iocandi ([ADR-002](002-licencia-animus-iocandi-interim.md)).
- Tests unitarios del pipeline corren sin I/O (`packages/llm-runtime`).

---

## Alternativas consideradas

| Alternativa | Descartada porque |
| --- | --- |
| Tipos LLM solo en `llm-runtime` | Los lenguajes derivados necesitan declarar mensajes en contratos sin depender del runtime |
| `edge-llm-fs` como legacy temporal | Filesystem es transporte legítimo (Maildir, spool) — U2 |
| Winston en `llm-runtime` | Acopla logging a un vendor; `LogEmitter` permite inyección |

---

## Referencias

- U1–U4, U6 cerrados en dossier §8
- [`INSTRUCTIONS/LAYER_0/LLM.instructions.md`](../../INSTRUCTIONS/LAYER_0/LLM.instructions.md)
- [`INSTRUCTIONS/LAYER_1/LLM_RUNTIME.instructions.md`](../../INSTRUCTIONS/LAYER_1/LLM_RUNTIME.instructions.md)
- [`INSTRUCTIONS/LAYER_1/ECOSYSTEM.md`](../../INSTRUCTIONS/LAYER_1/ECOSYSTEM.md) § Sampling ↔ LLM
