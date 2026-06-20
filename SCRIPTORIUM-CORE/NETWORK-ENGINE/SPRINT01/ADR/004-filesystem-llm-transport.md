# ADR-004 — Filesystem como transporte válido para el pipeline LLM

**Estado:** aceptado  
**Fecha:** 2026-06-20  
**Contexto:** [`DOSSIERS/cloud-router-integration-plan.md`](../../DOSSIERS/cloud-router-integration-plan.md) · programa S02-DECK (MT-2b, MT-5)  
**ADR monorepo:** [`ADR/0011-filesystem-llm-transport.md`](../../ADR/0011-filesystem-llm-transport.md)

---

## Problema

DECK original usa `input/*.json → processor → output/*.json` sin servidor HTTP. ¿Es legacy o un patrón de transporte legítimo en Network-Engine?

El contrato de DECK **es** el sistema de ficheros — agentes multi-turno depositan jobs JSON y recogen respuestas.

---

## Decisión

Mantener `@network-engine/edge-llm-fs` como adapter de primera clase:

- `createFileSystemLLMTransport({ provider, resolveModel, config, log })` expone `runBatch()` y `runWatch()`
- Chokidar watcher con debounce (`FILE_DEBOUNCE_MS`) y cola FIFO vía `runConcurrentJobs`
- Movimiento atómico `input → output → failed` (`move.ts`)
- Validación y carga JSON (`conversations.ts`)
- Winston (`createWinstonLogEmitter`) como implementación concreta de `LogEmitter` (U4)
- Config por entorno: `INPUT_DIR`, `OUTPUT_DIR`, `FAILED_DIR`, `MAX_CONCURRENCY`, `JOB_DELAY_MS`, …
- Batch mode para procesamiento one-shot; watch mode para operación continua

El filesystem es un transporte válido (cf. Maildir, spool), no un hack temporal.

---

## Consecuencias

- Modo offline para agentes sin servidor — paridad `bun run deck` / `bun run deck:watch` vs `cloud-router`.
- VPS/Node-RED puede consumir LLM vía sampling/orquestador; filesystem queda como modo operacional local del DECK.
- PubSub/HTTP son alternativas para otras topologías; ver [`INSTRUCTIONS/LAYER_3/EDGE.functional.md`](../../INSTRUCTIONS/LAYER_3/EDGE.functional.md).
- `llm-runtime` permanece sin conocer `node:fs` ni chokidar.

---

## Alternativas consideradas

| Alternativa | Descartada porque |
| --- | --- |
| Absorber filesystem solo en la app `deck` | Duplicaría I/O si otro consumidor necesita el mismo transporte |
| Eliminar batch y dejar solo watch | Pierde el caso de uso CI/script one-shot |
| HTTP wrapper sobre input/ | Añade servidor innecesario al patrón DECK |

---

## Referencias

- U2 cerrado en dossier §8
- [`INSTRUCTIONS/LAYER_0/LLM.instructions.md`](../../INSTRUCTIONS/LAYER_0/LLM.instructions.md)
- [`INSTRUCTIONS/LAYER_1/EDGE.instructions.md`](../../INSTRUCTIONS/LAYER_1/EDGE.instructions.md) § `edge-llm-fs`
