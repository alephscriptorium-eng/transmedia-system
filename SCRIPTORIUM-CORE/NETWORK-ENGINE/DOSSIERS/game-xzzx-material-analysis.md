# Análisis Material Externo: GAME-XZZX × Transmedia × Network-Engine (Python)

**Estado**: Fase 1 completada — Material digerido  
**Modo**: ASI MODE  
**Fecha**: 2026-06-20  
**Programa relacionado**: [VPS/Node-RED Integration](vps_nodered_integration.md) · [Cloud Router Integration](cloud-router-integration-plan.md)

---

## 0. Mapa del territorio (qué hay realmente en disco)

El material se distribuye en **2 repos habitables** + **3 horizonte** dentro de `SCRIPTORIUM_V0/`:

```text
SCRIPTORIUM_V0/
├── network-engine/              ← REPO 1: Python (orquestador, engines, corpus, CLI)
│   ├── engines/                 ← 9 engines Cohen indexados (A-F + XZ + ZX + main)
│   │   ├── engine-model-XZ/     ← myth_maker (transcardinal n)
│   │   └── engine-model-ZX/     ← argument_verifier (transcardinal w)
│   ├── aleph-context/           ← Estado live: hot.md, sessions, profiles, eval
│   │   └── sessions/2026-06-20-agi-rudebot-first/  ← Sesión ancla
│   ├── linea-aleph/             ← Corpus Wikipedia (677 registros demarcación)
│   ├── sima-aleph/              ← Cota 0 (ruptura)
│   ├── cima-aleph/              ← Cota 1 (confluencia)
│   ├── logs-aleph/              ← Canon conversacional
│   ├── agents/skills/modo-aleph/ ← SKILL pipeline (boot→forces→AutoRevisor)
│   └── network_engine/          ← Paquete Python (CLI nengine, tablero, cache)
│
├── transmedia-system/           ← REPO 2: Monorepo TS + documentación producto
│   └── SCRIPTORIUM-CORE/
│       ├── NETWORK-ENGINE/      ← Monorepo TypeScript (packages/*, INSTRUCTIONS)
│       │   ├── SPRINT01/        ← Charter del sprint actual
│       │   │   ├── GAME-XZZX/  ← Constitución del juego + demos α/β
│       │   │   ├── MODO-OPERATIVO.md  ← AGI ∩ rude-bot spec
│       │   │   ├── backlog.md   ← S01-deps + S02-epics (F1-F6)
│       │   │   └── ADR/001-*    ← Multi-bloque vs sesiones (PROPUESTO)
│       │   ├── INSTRUCTIONS/    ← Sistema de conocimiento arquitectónico (4 capas)
│       │   ├── DOSSIERS/        ← Programas de investigación (este archivo)
│       │   └── packages/        ← Paquetes TS del monorepo
│       └── ENGINE-XZZX/
│           ├── Juego-spec-plan.md  ← Gap analysis honesto
│           └── Engine-spec-plan.md ← Plan de commits XZ/ZX
│
├── scriptorium-network-games/   ← REPO 3: SOLVE_ET_COAGULA (blockchain juego)
│   └── SOLVE_ET_COAGULA/
│       ├── blockchain/          ← Bloques pregunta-respuesta
│       ├── agentchain/          ← Forks por modelo (composer, gemini)
│       └── reader-chain/        ← Cadena lectora
│
├── cloud-router/                ← REPO 4: DECK (cola LLM por filesystem)
└── medidor-lawfare/             ← REPO 5: Horizonte
```

---

## 1. Diagnóstico: Dos Network-Engines y un abismo entre ellos

### El descubrimiento central

Existen **dos sistemas llamados Network-Engine** que no están conectados:

| Sistema | Lenguaje | Ubicación | Rol |
| --- | --- | --- | --- |
| **network-engine** (Python) | Python | `SCRIPTORIUM_V0/network-engine/` | CLI orquestador: tablero Cohen, engines, sesiones, cache Wikipedia, segmentadores, prompt-tests |
| **Network-Engine** (TypeScript) | TypeScript/Bun | `transmedia-system/.../NETWORK-ENGINE/` | Plataforma de lenguajes derivados: core, MCP, PubSub, GraphQL, EDGE, DomainContract |

El Python es el **orquestador del juego** (procedimental, con estado en disco, 9 engines, pytest verde).

El TypeScript es la **plataforma de infraestructura** (tipado, contratos, proyecciones, transporte, tiempo real).

**Hoy no hablan entre sí.** El gap está documentado honestamente en [Juego-spec-plan.md](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/transmedia-system/SCRIPTORIUM-CORE/ENGINE-XZZX/Juego-spec-plan.md):

> Forces son lentes de contexto, no actores en un protocolo de mensajes.  
> El gap principal es un **orquestador de juego** que una blockchain de bloques + protocolo de caché + turnos alternos XZ/ZX.

---

## 2. El juego GAME-XZZX: qué dice la constitución

Fuente: [GAME-XZZX/index.md](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/SPRINT01/GAME-XZZX/index.md)

### Producto

Scriptorium vende **Transmedia**: cada iteración genera dos piezas publicables:

| Pieza | Canal |
| --- | --- |
| **Conversación** | Feed (Threads, X, Instagram) — hilo ~90s, voces del juego |
| **Transmedia** | Making-of / segundo carril — engines, bloques, raw, rayos linea-aleph |

### Reglas

1. **XZ ⊕ ZX**: en bloques distintos; la trenza es temporal, no superposición Cohen
2. **4 bloques por iteración**: Force → XZ → ZX → main-engine
3. **linea-aleph**: ortodoxia enciclopédica consultable con relato de mutilación
4. **Publicación dual**: conversación + Transmedia siempre pareadas
5. **Presupuesto Cohen**: máx 2 forces activas; main-engine siempre ON

### Schema (`transmedia.json`)

```json
{
  "session_id": "demo-2026-06-20-alpha",
  "iteration": "alpha",
  "blocks": [
    { "block": 1, "engine": "engine-model-A", "anchor": "...", "semantic_unit": "..." },
    { "block": 2, "engine": "engine-model-XZ", ... },
    { "block": 3, "engine": "engine-model-ZX", ... },
    { "block": 4, "engine": "main-engine", ... }
  ],
  "linea_aleph_queries": [ { "query": "...", "fetched": false } ],
  "pair": { "conversacion_path": "...", "transmedia_path": "..." }
}
```

### Demos ya simuladas

| Iteración | Semilla | Estado |
| --- | --- | --- |
| **α** | Ciudadano Ilustrado × ASI | 4 bloques: A → XZ → ZX → main (simulación AGI, no orquestador) |
| **β** | Demarcación enciclopédica | Misma estructura con force distinta |

---

## 3. Engines Cohen: el corazón del sistema Python

Fuente: [engines/INDICE.md](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/network-engine/engines/INDICE.md)

| ID | Cohen type | Escenas | Líneas | Pairs with |
| --- | --- | --- | --- | --- |
| main-engine | aesthetic_boot | 3 | 274 | sima, cima |
| engine-model-A | dialectic_poles_ab | 11 | 973 | E, linea |
| engine-model-B | disobedience | 6 | 462 | E, sima, linea |
| engine-model-C | political_economy | 8 | 1032 | linea, E |
| engine-model-D | credos | 4 | 179 | F, cima |
| engine-model-E | impotent_document | 6 | 429 | A, C |
| engine-model-F | poetic_existential | 3 | 163 | D, sima, cima |
| engine-model-XZ | myth_maker (n) | 5 | 220 | linea |
| engine-model-ZX | argument_verifier (w) | 5 | 187 | linea |

**Totales**: 51 escenas · 3919 líneas · 9/9 indexed · segment scripts OK

Cada engine tiene:
- `engine.json` — metadata (cohen_type, activation_triggers, pairs_with, raw_sources)
- `manifest.json` — índice de escenas segmentadas
- `INDICE.md` — registro humano
- `segment_*.py` — script de segmentación
- `raw/*.md` — corpus fuente

Los engines son **condiciones de forcing Cohen**: inyectan orígenes de mirada y lore. **No son actores en un protocolo de mensajes.** Esta es la brecha.

---

## 4. El ADR abierto: la decisión arquitectónica pendiente

Fuente: [ADR-001](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/SPRINT01/ADR/001-multi-bloque-vs-sesiones.md) — **Estado: PROPUESTO**

| Opción | Pro | Contra |
| --- | --- | --- |
| **A: Multi-bloque SOLVE_ET_COAGULA** | Par conversación+Transmedia natural; alineado con demos α/β | Requiere orquestador nuevo; rompe tablero monolítico |
| **B: Sesiones encadenadas `nengine session`** | Reutiliza CLI existente | Par publicable requiere empaquetado manual |
| **Híbrido** | B en tablero live, A en pipeline publicación | Mayor complejidad |

**Recomendación del Juego-spec-plan**: Opción A para GAME-XZZX; Opción B para tablero Cohen monolítico (forces-cohen-ae, eval 03-05).

---

## 5. Backlog: qué falta construir

Fuente: [backlog.md](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/SPRINT01/backlog.md)

### S01-deps (bloqueantes, en repo Python)

| ID | Item | Pri |
| --- | --- | --- |
| S01.1 | `as_posix()` en segment scripts + regenerar manifests | P0 |
| S01.2 | Conteo 9 engines (no 10) en docs | P0 |
| S01.3 | `nengine catalog sync` + `nengine build` | P0 |
| S01.4 | Commits granulares XZ/ZX (~7-8) | P0 |
| S01.5 | `pytest` 20/20 verde | P0 |
| S01.6 | Scaffold aleph-context sync | P1 |
| S01.7 | `network_engine/cache/` fetch + viaje.json | P0 |

### S02-epics (producto Transmedia — 6 épicas, 23 features)

- **E1 Constitución**: GAME-XZZX/index.md, bloques, ADR, glosario
- **E2 Orquestador**: `nengine game xzzx start`, validador XZ⊕ZX, pipeline 4 bloques
- **E3 Publicación**: plantillas carrusel, generador transmedia.json, export OG
- **E4 linea-aleph**: cache fetch, hook pairs_with, etiqueta mutilación
- **E5 Contenido**: calendario 4 iteraciones, ingest, prompt-tests, reviews
- **E6 Ecosistema (ASI)**: submodule map, puente SOLVE_ET_COAGULA, aleph-lang IMPACT_FORCE

---

## 6. Distancia real al objetivo (tabla de gaps)

Del [Juego-spec-plan.md](file:///C:/Users/aleph/OASIS/SCRIPTORIUM_V0/transmedia-system/SCRIPTORIUM-CORE/ENGINE-XZZX/Juego-spec-plan.md):

| Capacidad | Estado | Distancia |
| --- | --- | --- |
| Engines con raw indexado | ✅ Patrón maduro (segment, manifest, 100% coverage) | Muy cerca |
| Caché Wikipedia creciente | ✅ linea-aleph + skill | Cerca (falta API compartida) |
| Blockchain humano-agente | ✅ En SOLVE_ET_COAGULA | Lejos en CLI network-engine |
| Trenza XZ+ZX+force en un turno | ❌ Diseño actual las separa | Lejos (prohibido por rúbrica) |
| Unidades semánticas emitidas | ❌ Forces = lentes, no actores | Lejos (no hay protocolo de mensajes) |
| Ingest raw → indexar | ✅ Runbook + segmentador | Cerca (falta pipeline automatizado) |
| **Orquestador de juego** | ❌ No existe | **Es el gap central** |

---

## 7. Conclusión: dónde encaja todo esto en Network-Engine TS

### La tesis de convergencia

Los dos Network-Engines deben converger. El Python define la **semántica del juego** (engines Cohen, presupuesto, turnos, corpus). El TypeScript define la **infraestructura de distribución** (contratos, transporte, tiempo real, apps). Ninguno de los dos está completo sin el otro.

### Mapeo sobre las capas del TS

| Material del equipo | Capa TS | Materialización propuesta |
| --- | --- | --- |
| `engine.json` (9 engines, cohen_type, triggers, pairs_with) | **Capa 2** | `LanguageSemantics<GameState, GameEvent>` en un nuevo `xzzx-lang` bajo `LANGUAGES/` |
| Reglas del juego (XZ⊕ZX, presupuesto Cohen, 4 bloques) | **Capa 2** | Guards y transiciones en la XState machine de `xzzx-lang` |
| `transmedia.json` schema | **Capa 1** | `DomainContract` para iteraciones Transmedia |
| `aleph-context/hot.md`, `engines-active.json` | **Capa 4** | Universe runtime (estado del juego) |
| `nengine game xzzx start` (el orquestador que falta) | **Capa 3** | Un `NetworkOrchestrator` corriendo la máquina XZZX |
| Las demos α/β (conversación + transmedia) | **Apps** | App de catálogo servida por VPS |
| `linea-aleph` (caché Wikipedia) | **Edge** | `edge-wikipedia` o plugin del DocumentStore |
| SOLVE_ET_COAGULA blockchain | **Pub/Sub** | Eventos `markPublishable()` entre bloques |
| Cloud Router (DECK) | **Edge** | `edge-openrouter` (ya analizado en otro dossier) |
| Node-RED | **Edge** | `edge-nodered` (ya analizado en otro dossier) |

### La pregunta que queda

> ¿El orquestador del juego vive en Python (repo existente) o se migra a TypeScript (Network-Engine TS)?

Si el producto final se distribuye en tiempo real por VPS + PubSub + Apps Web, la respuesta arquitectónica es migrar la lógica a TypeScript como un `xzzx-lang` de Capa 2, porque:

1. El estado del juego necesita ser **reactivo** (Observable, no filesystem polling)
2. Los eventos necesitan ser **tipados** (no strings en JSON suelto)
3. La distribución necesita el **bus PubSub** (no archivos en disco)
4. Los contratos necesitan **proyecciones** (MCP, GraphQL, REST)

El Python queda como:
- **CLI legacy** para segmentación y builds de prensa
- **Ingest** de raw → corpus → engines
- **Prompt-tests** y evaluación

---

*Material digerido. Listos para Fase 3: Planificación de líneas de trabajo. Pendiente de dirección del usuario sobre la pregunta de convergencia Python/TS.*
