# Plan de Integración: Cloud Router (DECK) → Network-Engine

**Estado**: Fase 1–2 (Comprensión + Identificación de incertidumbres)  
**Modo**: ASI MODE  
**Fecha**: 2026-06-20  
**Fuente analizada**: `C:\Users\aleph\OASIS\SCRIPTORIUM_V0\cloud-router`  
**Programa relacionado**: [VPS/Node-RED Integration](vps_nodered_integration.md)

---

## 0. Diagnóstico: ¿Qué es Cloud Router exactamente?

Cloud Router (nombre público: **DECK**) es un procesador de conversaciones LLM multi-agente basado en archivos JSON. No tiene servidor HTTP. Su contrato es el sistema de ficheros:

```text
input/*.json  →  DECK (Bun/TS)  →  output/*.json
                     ↑
              OpenRouter API
```

### Componentes internos

| Módulo | Ficheros | Responsabilidad |
| --- | --- | --- |
| **IO** | `io/conversations.ts`, `io/move.ts` | Lectura/validación JSON, movimiento input→output→failed |
| **Jobs** | `jobs/watcher.ts`, `jobs/batch.ts`, `jobs/processor.ts`, `jobs/jobPool.ts` | Cola FIFO, debounce, concurrencia, pipeline de procesamiento |
| **OpenRouter** | `openrouter/chat.ts`, `openrouter/client.ts`, `openrouter/models.ts`, `openrouter/retry.ts`, `openrouter/modelFilter.ts`, `openrouter/sessionId.ts` | Adapter OpenRouter: envío, reintentos exponenciales, selección de modelo, caché Anthropic, context-compression |
| **Logging** | `logging/logger.ts`, `logging/states.ts`, `logging/jobSession.ts` | Winston JSON + rotación + máquina de estados implícita del pipeline |
| **UI** | `ui/modelPicker.ts` | Selector interactivo stdin cuando no hay modelo fijo |
| **Config** | `config.ts` | `.env` → objeto `config as const` |
| **Types** | `types.ts` | `ConversationJob`, `ChatMessage`, `TokenUsage`, `ChatCompletionResult` |

### Hallazgo arquitectónico clave

`states.ts` ya contiene una **máquina de estados implícita** alineada con XState:

```ts
// Del propio código fuente
/** Documented transitions for future XState service definition. */
export const DECK_TRANSITIONS: ReadonlyArray<{
  event: DeckEventType;
  from: DeckStateType | DeckStateType[];
  to: DeckStateType;
}> = [ /* 17 transiciones documentadas */ ];
```

Esto no es accidental. DECK ya piensa en estados y eventos. La integración con Network-Engine no es un port; es una **convergencia natural**.

### Dependencias externas

```text
@openrouter/sdk  → cliente OpenRouter
chokidar         → file watcher cross-platform
winston          → logging JSON estructurado
```

---

## 1. Pregunta estratégica de Network-Engine

> ¿En qué capa pertenece Cloud Router?

```text
Capa 0: TypeScript (metalenguaje anfitrión)
Capa 1: Network-Engine (plataforma: contratos, primitivas, plugins)
Capa 2: Lenguajes Derivados (reglas semánticas específicas)
Capa 3: Máquinas (instancias ejecutables bajo reglas de Capa 2)
Capa 4: Universos (datos en tiempo de ejecución)
```

### Respuesta: **No es una sola capa. DECK se descompone en tres.**

| Aspecto de DECK | Capa | Justificación |
| --- | --- | --- |
| El **protocolo de conversación** (`ConversationJob`, `ChatMessage`, pipeline states/events) | **Capa 1** (Core) | Es un contrato agnóstico de dominio. Cualquier lenguaje derivado podría necesitar enviar conversaciones a un LLM. |
| El **adapter OpenRouter** (cliente, retry, model picker, session routing, cache) | **Edge** (Capa 1) | Es un adaptador de transporte concreto hacia un proveedor externo. Análogo a `edge-graphdb` (HTTP/SPARQL) o `edge-pubsub` (Socket.IO). |
| El **pipeline filesystem** (watcher, batch, input→output, chokidar) | **Edge** (Capa 1) | Es un adaptador de I/O concreto: el "transporte" de DECK es el filesystem, no HTTP ni WebSockets. |
| La **lógica de cola, concurrencia y orquestación de jobs** | **MCP Runtime** analógico | Es la capa de ejecución neutral que podría funcionar sobre filesystem, HTTP, o PubSub. |
| Un agente que **usa** DECK para resolver tareas narrativas | **Capa 2/3** | El uso concreto (qué se pregunta al LLM, cómo se interpretan las respuestas) es dominio de un lenguaje derivado. |

---

## 2. Mapa de encaje con paquetes existentes

```text
@network-engine/core
  ├─ contracts.ts  ← NUEVO: LLMConversationContract (DomainContract para jobs LLM)
  └─ types.ts      ← NUEVO: ChatMessage, ConversationJob como tipos core
                             (agnósticos de OpenRouter)

@network-engine/llm-runtime  ← NUEVO paquete (análogo a mcp-runtime)
  ├─ pipeline.ts   ← Pipeline neutral: validate → resolve model → send → collect
  ├─ types.ts      ← LLMProvider interface, LLMResult, ModelResolution
  └─ queue.ts      ← Cola genérica (FIFO, concurrencia, delay, retry)

@network-engine/edge-openrouter  ← NUEVO paquete edge
  ├─ client.ts     ← Adapter concreto OpenRouter SDK
  ├─ retry.ts      ← Política de reintentos con backoff
  ├─ models.ts     ← Catálogo + filtro de modelos
  ├─ session.ts    ← Session routing + cache control
  └─ index.ts      ← createOpenRouterProvider(): LLMProvider

@network-engine/edge-llm-fs  ← NUEVO paquete edge (opcional, para modo DECK standalone)
  ├─ watcher.ts    ← Chokidar watcher → cola
  ├─ batch.ts      ← Procesamiento batch desde disco
  └─ index.ts      ← createFileSystemLLMTransport()

@network-engine/apps
  └─ catalog/deck/ ← NUEVA app: App<DeckConfig, 'deck', '1.0.0'>
```

### Diagrama de dependencias (respetando la invariante de capa)

```text
core                                         (Capa 0-1, agnóstico)
  └─ llm-runtime                             (runtime neutral, sin I/O)
       ├─ edge-openrouter                    (transporte: OpenRouter API)
       └─ edge-llm-fs                        (transporte: filesystem)
            └─ apps/catalog/deck             (consumidor final)
```

**Verificación de la regla de oro:**
- ✅ `core` no importa `llm-runtime` ni `edge-*`
- ✅ `llm-runtime` no importa `edge-openrouter` ni `edge-llm-fs`
- ✅ `edge-*` consume `llm-runtime` y/o `core`, nunca al revés
- ✅ `apps` consume todo, nunca es consumido

---

## 3. ¿Qué entra en INSTRUCTIONS? Recorrido completo por capas

### LAYER_0: Nueva tecnología base

#### [NEW] `INSTRUCTIONS/LAYER_0/OPENROUTER.instructions.md`

Protocolo del SDK OpenRouter como tecnología base (análogo a `SOCKETIO.instructions.md`, `MONGODB.instructions.md`):

- API de chat completions
- Session routing (`session_id` → sticky routing)
- Cache control Anthropic (`cache_control: ephemeral`)
- Context compression plugin
- Modelo de pricing y filtros (free, per-M limits)
- Rate limiting y retry policy
- Responses API (futura, ya hay spike en `scripts/`)

#### [NEW] `INSTRUCTIONS/LAYER_0/LLM.instructions.md`

Protocolo genérico de interacción con LLMs (provider-agnóstico):

- Contrato `ChatMessage { role, content }`
- Contrato `ConversationJob { id, messages, meta }`
- Pipeline canónico: validate → resolve model → send → collect
- Sesiones multi-turno y gestión de historial
- Token usage tracking
- Principio: el LLM es un **recurso externo**, no un componente del core

### LAYER_1: Análisis técnico de los nuevos paquetes

#### [NEW] `INSTRUCTIONS/LAYER_1/LLM_RUNTIME.instructions.md`

Constitución técnica del runtime LLM neutral (análogo a `MCP_RUNTIME.instructions.md`):

- Arquitectura de dependencias (qué importa, qué prohíbe)
- Interface `LLMProvider` (contrato que implementa cada edge adapter)
- Pipeline processor: estados y eventos (heredados de `DECK_TRANSITIONS`)
- Queue/pool de jobs: concurrencia, delay, retry scheduling
- Logging estructurado (estados del pipeline)
- **Regla:** el runtime no conoce OpenRouter, filesystem ni stdin

#### [NEW] `INSTRUCTIONS/LAYER_1/EDGE.instructions.md` — Secciones nuevas

Dos nuevos miembros en la familia edge:

**`@network-engine/edge-openrouter`**
- Adapter concreto `LLMProvider` → OpenRouter SDK
- Retry con backoff exponencial
- Model resolution: `pinnedModel → lastModel → defaultModel → picker`
- Session ID management
- Cache control (Anthropic ephemeral)
- Context compression (OpenRouter plugin)
- Model filter (free only, max price/M)
- **Límite:** único punto que importa `@openrouter/sdk`

**`@network-engine/edge-llm-fs`**
- Transporte filesystem para el pipeline LLM
- Chokidar watcher con debounce
- Movimiento atómico input→output→failed
- Multi-agente por prefijo de fichero
- **Límite:** único punto que importa `chokidar` y usa `node:fs`

### LAYER_3: Análisis funcional

#### [NEW] `INSTRUCTIONS/LAYER_3/LLM_RUNTIME.functional.md`

- ¿Qué significa "enviar una conversación a un LLM" en el contexto de Network-Engine?
- El LLM como **oráculo externo**: la máquina de estados del core despacha un evento, el runtime LLM lo resuelve y devuelve una respuesta que muta el universo
- Relación con MCP Sampling: `LLMProvider` puede ser el backend de `SamplingProvider` en contratos
- Relación con PubSub: jobs y resultados son `markPublishable()` → distribución multi-proceso

#### [NEW] `INSTRUCTIONS/LAYER_3/EDGE.functional.md` — Secciones nuevas

- Racional funcional de `edge-openrouter` y `edge-llm-fs`
- Por qué el filesystem es un transporte válido (no solo un hack legacy)
- Cuándo usar filesystem vs. HTTP vs. PubSub como canal de jobs

### LAYER_2: Impacto en el monorepo operativo

#### [UPDATE] `INSTRUCTIONS/LAYER_2/MONOREPO.instructions.md`

Registrar los nuevos paquetes en la estructura del monorepo:

```text
packages/
  llm-runtime/        ← Runtime neutral LLM
  edge-openrouter/    ← Adapter OpenRouter
  edge-llm-fs/        ← Adapter filesystem (DECK mode)
```

### LAYER_4: DevOps

#### [UPDATE] `INSTRUCTIONS/LAYER_4/` (si aplica Docker)

- DECK puede correr como sidecar en Docker junto al PubSub Hub
- Volumen compartido para `input/`/`output/` en topología Docker

---

## 4. Mapeo de tipos DECK → Network-Engine

| Tipo DECK actual | Destino Network-Engine | Paquete |
| --- | --- | --- |
| `ChatMessage` | `ChatMessage` (core type) | `core` |
| `ConversationJob` | `LLMConversationJob` | `core` (o `llm-runtime`) |
| `ConversationMeta` | `LLMJobMeta` | `core` |
| `TokenUsage` | `LLMTokenUsage` | `core` |
| `ChatCompletionResult` | `LLMCompletionResult` | `core` |
| `OpenRouterModel` | `LLMModelInfo` (genérico) | `llm-runtime` |
| `DeckState` | Heredar como states del pipeline LLM | `llm-runtime` |
| `DeckEvent` | Heredar como events del pipeline LLM | `llm-runtime` |
| `DECK_TRANSITIONS` | Formalizar como XState machine | `llm-runtime` |
| `config` | `LLMRuntimeConfig` + `OpenRouterConfig` | `llm-runtime` + `edge-openrouter` |

### Convergencia con el core existente

La máquina de estados de DECK (`DECK_TRANSITIONS`) se puede expresar nativamente como una XState machine en `llm-runtime`, siguiendo el mismo patrón que `engine.ts` en `core`:

```ts
// llm-runtime/src/pipeline-machine.ts
import { setup } from 'xstate';

export const llmPipelineMachine = setup({
  types: {
    context: {} as LLMPipelineContext,
    events: {} as LLMPipelineEvent,
  },
  // ... actions, guards
}).createMachine({
  id: 'llm-pipeline',
  initial: 'idle',
  states: {
    idle: { /* ... */ },
    validating: { /* ... */ },
    resolvingModel: { /* ... */ },
    requesting: { /* ... */ },
    retrying: { /* ... */ },
    writingOutput: { /* ... */ },
    completed: { /* ... */ },
    failed: { /* ... */ },
  }
});
```

---

## 5. La relación clave: LLM Runtime ↔ MCP Sampling

Esta es la conexión arquitectónica más interesante. En [ECOSYSTEM.md](../INSTRUCTIONS/LAYER_1/ECOSYSTEM.md) §Sampling, se define:

> Tareas como criticar una ontología, evaluar consistencia, revisar un contrato... deben pasar por Prompt + Sampling.

El `LLMProvider` del nuevo `llm-runtime` es el **backend natural** del `SamplingProvider` abstracto que se definió en la Fase 5 del plan de migración del ecosystem:

```text
DomainContract
  └─ sampling: { critiqueDesign: { promptTemplate: string } }
       └─ SamplingProvider (abstracto, core)
            └─ LLMProvider (concreto, llm-runtime)
                 └─ OpenRouterProvider (transporte, edge-openrouter)
```

Esto cierra el loop: los contratos de dominio declaran qué tareas cognitivas necesitan sampling → el runtime LLM las ejecuta → el adapter OpenRouter las envía al modelo adecuado.

---

## 6. Relación con el programa VPS/Node-RED

DECK resuelve una pieza del puzzle del [dossier VPS/Node-RED](vps_nodered_integration.md):

```text
¿Cómo habla el sistema con LLMs para generar respuestas narrativas en el ARG?
```

En el contexto del juego:
- Un Game Master diseña un flujo en Node-RED que incluye un nodo "Consultar al LLM"
- Ese nodo despacha un evento al `NetworkOrchestrator`
- El orchestrator invoca el `LLMProvider` vía sampling contract
- `edge-openrouter` envía a OpenRouter y devuelve la respuesta
- La respuesta muta el estado del universo ARG
- El PubSub distribuye el cambio a todas las apps de los jugadores

DECK en modo filesystem (`edge-llm-fs`) queda como **modo operacional offline** para agentes que trabajan sin servidor.

---

## 7. Plan de ejecución por fases

### Fase 0: Inventario y tipos base
- [ ] Extraer `ChatMessage`, `ConversationJob`, `TokenUsage` como tipos core agnósticos
- [ ] Documentar la tabla de mapeo DECK→NE tipos
- [ ] Crear `LAYER_0/LLM.instructions.md` (protocolo genérico)
- [ ] Crear `LAYER_0/OPENROUTER.instructions.md` (protocolo específico)

### Fase 1: `@network-engine/llm-runtime` (pipeline neutral)
- [ ] Crear paquete `packages/llm-runtime/`
- [ ] Definir `LLMProvider` interface
- [ ] Migrar `DeckState`/`DeckEvent`/`DECK_TRANSITIONS` → XState machine formal
- [ ] Implementar cola genérica (extraer de `watcher.ts`/`jobPool.ts`)
- [ ] Implementar processor genérico (extraer de `processor.ts`)
- [ ] Tests unitarios sin I/O
- [ ] Crear `LAYER_1/LLM_RUNTIME.instructions.md`
- [ ] Crear `LAYER_3/LLM_RUNTIME.functional.md`

### Fase 2: `@network-engine/edge-openrouter` (adapter concreto)
- [ ] Crear paquete `packages/edge-openrouter/`
- [ ] Migrar `openrouter/client.ts` → `createOpenRouterProvider()`
- [ ] Migrar `openrouter/chat.ts` → implementación de `LLMProvider.send()`
- [ ] Migrar `openrouter/retry.ts` → retry policy configurable
- [ ] Migrar `openrouter/models.ts` + `modelFilter.ts` → model resolution
- [ ] Migrar `openrouter/sessionId.ts` → session management
- [ ] Tests contra mocks (sin llamadas reales a OpenRouter)
- [ ] Actualizar `LAYER_1/EDGE.instructions.md` con sección `edge-openrouter`

### Fase 3: `@network-engine/edge-llm-fs` (transporte filesystem, opcional)
- [ ] Crear paquete `packages/edge-llm-fs/`
- [ ] Migrar `jobs/watcher.ts` → chokidar adapter
- [ ] Migrar `jobs/batch.ts` → batch processor
- [ ] Migrar `io/move.ts` → file mover
- [ ] Migrar `io/conversations.ts` → JSON loader/validator
- [ ] Actualizar `LAYER_1/EDGE.instructions.md` con sección `edge-llm-fs`

### Fase 4: Integración con Ecosystem
- [ ] Conectar `LLMProvider` como backend de `SamplingProvider`
- [ ] Actualizar `ECOSYSTEM.md` con la nueva entrada en la matriz de trazabilidad
- [ ] Actualizar `LAYER_2/MONOREPO.instructions.md`
- [ ] Registrar en `tsconfig.json` del workspace

### Fase 5: App DECK en el catálogo
- [ ] Crear `packages/apps/src/catalog/deck/`
- [ ] Implementar `DeckApp implements App<DeckConfig, 'deck', '1.0.0'>`
- [ ] Wire: `createNetworkEngine()` + `LLMProvider` + filesystem transport
- [ ] Verificar que `bun run start deck` equivale a `bun run watch` del DECK original

### Fase 6: Documentación y ADR
- [ ] ADR: `LLMProvider` como interfaz neutral de acceso a LLMs
- [ ] ADR: Filesystem como transporte válido para el pipeline LLM
- [ ] Crear `LAYER_3/EDGE.functional.md` secciones nuevas
- [ ] Actualizar tabla de paquetes en `ECOSYSTEM.md`

---

## 8. Incertidumbres abiertas

| # | Incertidumbre | Impacto | Resolución propuesta |
| --- | --- | --- | --- |
| U1 | ¿`ChatMessage` debe vivir en `core` o en `llm-runtime`? | Si va en core, cualquier lenguaje derivado puede declarar contratos con mensajes LLM. Si va en llm-runtime, se reduce el footprint del core. | **Propuesta:** en `core` como tipo puro (sin dependencias), igual que `AppId` o `UniverseId`. Es un contrato, no una implementación. |
| U2 | ¿Mantener `edge-llm-fs` o considerarlo legacy? | El modo filesystem es valioso para agentes offline y testing, pero añade un paquete. | **Propuesta:** mantenerlo como adapter de primera clase. El filesystem como cola es un patrón legítimo (cf. Maildir, spool). |
| U3 | ¿El `modelPicker.ts` (stdin interactivo) va en edge-openrouter o en la app? | Es I/O de terminal, no es OpenRouter. | **Propuesta:** en la app `deck` (es UI, no transporte). El provider recibe el modelo ya resuelto. |
| U4 | ¿Winston se mantiene o se migra al logging del core? | DECK usa Winston; Network-Engine no tiene logging formal definido. | **Propuesta:** `llm-runtime` define un `LogEmitter` interface; `edge-llm-fs` inyecta Winston. Esto permite que otros edges usen otros loggers. |
| ~~U5~~ | ~~¿DECK original se mantiene como repo independiente o se absorbe?~~ | ~~`cloud-router` es GPL-3.0; Network-Engine puede tener licencia diferente.~~ | **Cerrado (ADR-002):** **dual frame** — `cloud-router` permanece repo externo GPL-3.0; migración al monorepo TS por copia con atribución; monorepo publica licencia compuesta [`LICENSE-ANIMUS-IOCATI.md`](../LICENSE-ANIMUS-IOCATI.md) (GPL-3.0 + capa Animus Iocandi; AIGPL v4 pendiente). SPDX: `GPL-3.0-or-later` + referencia al documento compuesto. Ver [ADR-002](../SPRINT01/ADR/002-licencia-animus-iocandi-interim.md). |
| U6 | ¿La Responses API de OpenRouter (spike en `scripts/`) necesita un adapter ahora? | Los spikes sugieren que hay interés futuro en la API de respuestas. | **Propuesta:** diseñar `LLMProvider` con extensibilidad para Responses API, pero no implementar hasta que haya necesidad real. |

---

## 9. Verificación (DoD)

El refactor no estará "hecho" cuando compile. Estará hecho cuando:

- [ ] `bun run typecheck` pasa en todo el workspace
- [ ] `bun run test` pasa (tests migrados + nuevos)
- [ ] Toda nueva tecnología (OpenRouter, LLM genérico) tiene documento LAYER_0
- [ ] Todo nuevo paquete tiene documento LAYER_1 (técnico) y LAYER_3 (funcional)
- [ ] La tabla de trazabilidad en ECOSYSTEM.md incluye los nuevos paquetes
- [ ] `edge-openrouter` no es importado por `core`, `llm-runtime` ni ningún otro `edge-*`
- [ ] `llm-runtime` no conoce OpenRouter ni chokidar ni Winston
- [ ] `core` no conoce `llm-runtime`
- [ ] El app `deck` del catálogo puede ejecutar el pipeline completo de DECK original
- [ ] Al menos un ADR documenta la decisión de diseño principal

---

*Dossier abierto. U5 cerrada (ADR-002). Pendiente ubicación de ChatMessage (U1) antes de ejecutar fases de código.*
