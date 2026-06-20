# LLM Runtime — Análisis Funcional

> **Análisis técnico:** [LAYER_1/LLM_RUNTIME.instructions.md](../LAYER_1/LLM_RUNTIME.instructions.md)

## ¿Qué significa "enviar una conversación a un LLM"?

En Network-Engine, el LLM es un **oráculo externo**: la máquina de estados del dominio (o un agente DECK) despacha un trabajo cognitivo; el runtime LLM lo resuelve y devuelve una respuesta que puede mutar el universo o un fichero de salida.

El runtime **no decide** qué preguntar ni cómo interpretar la respuesta en dominio — solo ejecuta el pipeline canónico validate → resolve model → send → collect.

## Flujo funcional

```text
Entrada (job JSON, evento de dominio, sampling request)
  ↓
LLMConversationJob
  ↓
processConversationJob (neutral, sin I/O)
  ↓
LLMProvider (edge-openrouter u otro)
  ↓
LLMCompletionResult
  ↓
Salida (job actualizado, mutación de universo, fichero output/)
```

## Relación con MCP Sampling

`LLMProvider` es el backend natural de `SamplingProvider`:

```text
DomainContract.sampling
  → SamplingCapability (core/contracts)
  → SamplingProvider.sample() (llm-runtime)
  → createSamplingProviderFromLLM()
  → LLMProvider.sendChat()
  → edge-openrouter
```

Tareas cognitivas (crítica, consistencia, revisión de contrato) deben declararse como **sampling** en el contrato, no como tools CRUD. Ver [ECOSYSTEM.md](../LAYER_1/ECOSYSTEM.md) § Sampling ↔ LLM.

## Relación con PubSub

Jobs y resultados pueden ser `markPublishable()` para distribución multi-proceso (sprint posterior). El pipeline filesystem (`edge-llm-fs`) cubre el modo offline; PubSub cubre cluster; HTTP cubre integraciones síncronas.

## DECK como consumidor de referencia

La app `deck` ensambla:

```text
createOpenRouterProvider() + createDeckModelResolver() + createFileSystemLLMTransport()
```

Equivale operacionalmente a `cloud-router` (DECK): `input/*.json → processor → output/*.json`.

## Anti-patrones

- Meter OpenRouter o chokidar dentro de `llm-runtime`
- Usar el LLM como storage o como motor de workflow
- Exponer `modelPicker` stdin desde un edge (es UI de app)
- Tratar sampling como tool de mutación

SPDX: `GPL-3.0-or-later` — Animus Iocandi layer: see `LICENSE-ANIMUS-IOCATI.md`.
