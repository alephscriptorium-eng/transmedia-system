# OpenRouter — Protocolo base (Capa 0)

> **Paquete edge:** `@network-engine/edge-openrouter` (único importador de `@openrouter/sdk`)
> **Constitución técnica:** [LAYER_1/EDGE.instructions.md](../LAYER_1/EDGE.instructions.md) § `edge-openrouter`
> **ADR:** [SPRINT01/ADR/003](../../SPRINT01/ADR/003-llm-provider-neutral-interface.md)

## API de chat completions

- Endpoint: `https://openrouter.ai/api/v1/chat/completions`
- SDK: `@openrouter/sdk` — `client.chat.send({ chatRequest })`
- Implementación NE: `createOpenRouterProvider()` → `LLMProvider`

## Session routing

Resolución en `resolveOpenRouterSessionId(job)` (prioridad):

1. `meta.sessionId`
2. `meta.openrouterSessionId`
3. `job.id`
4. UUID efímero (`synthetic: true`) — emite warning vía `DeckEvent.SESSION_CONTINUE`

El `sessionId` se pasa al SDK para sticky routing multi-turno.

## Cache control (Anthropic)

- Modelos `anthropic/*` o `openrouter/anthropic/*`
- `cacheControl: { type: "ephemeral" }` cuando `meta.enableCache !== false`
- Tokens cacheados reportados en `LLMTokenUsage.cached_tokens` / `cache_write_tokens`
- Emite `DeckEvent.CACHE_HIT` cuando hay cache hit

## Context compression

- Plugin `context-compression` cuando `meta.compressContext === true`
- Requiere session ID estable (recomendado)
- Emite `DeckEvent.CONTEXT_COMPRESSED` antes del request

## Retry policy

- 429 y 5xx → backoff exponencial con jitter (`withRetryableRequest`)
- Respeta header `Retry-After`
- Emite `DeckEvent.LLM_REQUEST_RETRY` en cada reintento
- Configurable vía `RetryPolicyConfig` (`llmMaxRetries`, `llmRetryBaseMs`, `llmRetryMaxMs`)

## Model filters y catálogo

- `listModelsForPicker()` — catálogo con caché TTL
- `assertModelAllowedById()` — valida contra filtros
- Variables de entorno (app `deck`):
  - `MODELS_FREE_ONLY`
  - `MODELS_MAX_PROMPT_PER_M`
  - `MODELS_MAX_COMPLETION_PER_M`
  - `MODELS_CACHE_TTL_MS`

## Responses API

Extensibilidad prevista en `LLMProvider`; implementación diferida (incertidumbre U6 del dossier DECK).

## Archivos del adapter

```text
packages/edge-openrouter/src/
├── client.ts       # getOpenRouterClient()
├── provider.ts     # createOpenRouterProvider()
├── retry.ts        # withRetryableRequest, RetryPolicyConfig
├── models.ts       # listModelsForPicker
├── modelFilter.ts  # assertModelAllowedById
├── sessionId.ts    # resolveOpenRouterSessionId
└── index.ts
```

SPDX: `GPL-3.0-or-later` — Animus Iocandi layer: see `LICENSE-ANIMUS-IOCATI.md`.
