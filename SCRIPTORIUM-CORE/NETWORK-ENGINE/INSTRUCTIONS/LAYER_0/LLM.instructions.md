# LLM — Protocolo genérico (Capa 0)

> **Paquetes destino:** `@network-engine/core` (tipos puros), `@network-engine/llm-runtime` (runtime neutral)
> **Análisis técnico:** [LAYER_1/LLM_RUNTIME.instructions.md](../LAYER_1/LLM_RUNTIME.instructions.md)
> **Análisis funcional:** [LAYER_3/LLM_RUNTIME.functional.md](../LAYER_3/LLM_RUNTIME.functional.md)

## Principio

El LLM es un **recurso externo**, no un componente del core. Los tipos viven en `core`; la orquestación en `llm-runtime`; el transporte en `edge-*` (OpenRouter, filesystem).

## Contrato de mensajes

```ts
type MessageRole = "system" | "user" | "assistant";

interface ChatMessage {
  role: MessageRole;
  content: string;
}
```

## Contrato de job

```ts
interface LLMJobMeta {
  createdAt?: string;
  lastModel?: string | null;
  pinnedModel?: string;
  processedAt?: string;
  usage?: LLMTokenUsage;
  sessionId?: string;
  turn?: number;
  openrouterSessionId?: string;
  lastResponseId?: string;
  compressContext?: boolean;
  enableCache?: boolean;
  /** Trazabilidad agente (agent, seq, source, scene_id, …) */
  [key: string]: string | number | boolean | null | LLMTokenUsage | undefined;
}

interface LLMConversationJob {
  id?: string;
  messages: ChatMessage[];
  meta?: LLMJobMeta;
}
```

Aliases DECK conservados en `core`: `ConversationJob`, `ConversationMeta`, `TokenUsage`, `ChatCompletionResult`.

## Token usage y resultado

```ts
interface LLMTokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cached_tokens?: number;
  cache_write_tokens?: number;
}

interface LLMCompletionResult {
  content: string;
  model: string;
  usage?: LLMTokenUsage;
}
```

## Pipeline canónico

1. **validate** — esquema JSON; último mensaje debe ser `user`
2. **resolve model** — `pinnedModel → lastModel → defaultModel → picker` (picker interactivo en `apps/catalog/deck`, no en edges)
3. **send** — vía `LLMProvider.sendChat()` (implementado por `edge-openrouter` u otro adapter)
4. **collect** — `appendAssistantMessage()`: append assistant, token usage, `turn`, `processedAt`

Estados y eventos del pipeline: `DeckState` / `DeckEvent` / `DECK_TRANSITIONS` en `@network-engine/llm-runtime` (17 transiciones documentadas; máquina XState en `pipeline-machine.ts`).

## Sesiones multi-turno

- `meta.sessionId` o `meta.openrouterSessionId` o `job.id` → identidad estable para sticky routing
- `hasStableSessionId(job)` en `core` indica si hay ID reutilizable
- `meta.turn` incrementa en cada respuesta assistant

## Trazabilidad DECK → Network-Engine

| Tipo DECK | Tipo NE | Paquete |
| --- | --- | --- |
| `ChatMessage` | `ChatMessage` | `core` |
| `ConversationJob` | `LLMConversationJob` | `core` |
| `ConversationMeta` | `LLMJobMeta` | `core` |
| `TokenUsage` | `LLMTokenUsage` | `core` |
| `ChatCompletionResult` | `LLMCompletionResult` | `core` |
| `OpenRouterModel` | `LLMModelInfo` | `core` |
| `DeckState` / `DeckEvent` | `DeckState` / `DeckEvent` | `llm-runtime` |
| `DECK_TRANSITIONS` | `DECK_TRANSITIONS` + `pipelineMachine` | `llm-runtime` |

## Regla de capa

```text
core define tipos LLM (sin dependencias de runtime).
core no importa llm-runtime ni edge-*.
```

SPDX: `GPL-3.0-or-later` — Animus Iocandi layer: see `LICENSE-ANIMUS-IOCATI.md`.
