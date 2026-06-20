# ADR 0010: LLMProvider como interfaz neutral de acceso a LLMs

## Estado

Aceptado (2026-06-20).

## Contexto

Cloud Router (DECK) acoplaba OpenRouter, filesystem y orquestación en un solo paquete. La integración en Network-Engine requiere separar:

- Tipos de conversación (`core`)
- Pipeline neutral (`llm-runtime`)
- Transporte OpenRouter (`edge-openrouter`)
- Transporte filesystem (`edge-llm-fs`)

## Decisión

1. `LLMProvider` vive en `@network-engine/llm-runtime` como contrato de envío.
2. `ChatMessage`, `LLMConversationJob`, `LLMTokenUsage` viven en `@network-engine/core` (U1 cerrado).
3. `modelPicker` vive en la app `deck`, no en edges (U3).
4. `LogEmitter` vive en `llm-runtime`; Winston solo en `edge-llm-fs` (U4).
5. Responses API: extensibilidad en interfaz, sin implementar (U6).

## Consecuencias

- `core` no importa `llm-runtime` ni `edge-*`.
- `llm-runtime` no importa OpenRouter ni chokidar.
- Código migrado desde `cloud-router` lleva SPDX `GPL-3.0-or-later` + referencia Animus Iocandi.

## Referencias

- [cloud-router-integration-plan.md](../DOSSIERS/cloud-router-integration-plan.md)
- [LLM_RUNTIME.instructions.md](../INSTRUCTIONS/LAYER_1/LLM_RUNTIME.instructions.md)
