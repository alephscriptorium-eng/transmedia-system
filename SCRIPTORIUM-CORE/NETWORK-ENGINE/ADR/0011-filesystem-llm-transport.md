# ADR 0011: Filesystem como transporte válido para el pipeline LLM

## Estado

Aceptado (2026-06-20).

## Contexto

DECK usa `input/*.json → processor → output/*.json` sin servidor HTTP. Algunos equipos podrían considerar esto un hack legacy.

## Decisión

Mantener `@network-engine/edge-llm-fs` como adapter de primera clase (U2). El filesystem como cola es un patrón legítimo (cf. Maildir, spool).

`createFileSystemLLMTransport()` expone:
- `runBatch()` — procesa todos los JSON en `input/`
- `runWatch()` — chokidar con debounce y cola FIFO

## Consecuencias

- App `deck` compone `edge-openrouter` + `edge-llm-fs`.
- Modo offline para agentes sin servidor.
- Paridad con `bun run watch` del DECK original vía `bun run start deck --watch`.

## Referencias

- [EDGE.functional.md](../INSTRUCTIONS/LAYER_3/EDGE.functional.md)
- [cloud-router-integration-plan.md](../DOSSIERS/cloud-router-integration-plan.md)
