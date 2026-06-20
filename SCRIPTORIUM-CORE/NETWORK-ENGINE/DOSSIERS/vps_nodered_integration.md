# Programa de Investigación: Distribución de Apps ARG sobre VPS + Node-RED

**Estado**: Fase 1 — Comprensión del problema + Identificación de incertidumbres  
**Modo**: ASI MODE  
**Fecha**: 2026-06-20  
**Programa**: Integración del ecosistema Network-Engine con infraestructura VPS (escrivivir) y orquestación Node-RED para distribución de experiencias de juego transmedia.

---

## 0. Premisa: No estamos "conectando cosas"

Lo que nos piden no es un endpoint ni un webhook. Nos piden establecer una **cadena de propagación de estados** entre un motor de ficción interactiva (el juego ARG) y múltiples interfaces distribuidas. La pregunta real es:

> ¿Cómo convertimos Network-Engine —que ya es una plataforma de lenguajes, contratos y proyecciones— en el sistema nervioso de una ficción interactiva distribuida?

Y la respuesta debe respetar las capas que ya existen, no inventar un stack paralelo.

---

## 1. ¿Qué es una "App" en Network-Engine? (no es lo que parece)

Una App en este ecosistema **no es una aplicación web convencional**. Es un concepto preciso definido en [APPS.instructions.md](../INSTRUCTIONS/LAYER_1/APPS.instructions.md) y [APPS.functional.md](../INSTRUCTIONS/LAYER_3/APPS.functional.md):

### Definición formal

Una App es una clase que implementa `App<Config, RawId, Version>` de `@network-engine/core`:

```text
manifest: { id: AppId, rawId: string literal, name, version }
status: AppStatus ('STOPPED' | 'RUNNING')
init(config) → configura
run()         → arranca
isRunning()   → type guard
```

### Definición funcional

> Las apps son *expresiones escritas en un lenguaje derivado*. Son la consecuencia del sistema, no su propósito. Son demostraciones de que los axiomas del núcleo pueden sostener sistemas lógicos complejos.

### Taxonomía actual del catálogo

| Tipo | Claves | Función |
| --- | --- | --- |
| **Demo** | `hello`, `graph` | Pruebas mínimas de arranque (sin MCP completo) |
| **Lenguaje** | `aleph`, `compose`, `compose-lang` | Materializaciones de Capa 2 bajo `LANGUAGES/*/app` |
| **MCP Navigator** | `aleph-os`, `aleph-os-dynamic` | Proyección Resource-first del OS cognitivo |
| **Infra** | `hub` | Hub Socket.IO para federación local |
| **Gateway** | `gateway` | Entrypoint Docker GraphQL-only |

### Implicación para el juego ARG

Cada "app del juego" que distribuyamos será una entrada más en este catálogo: una `App<ARGConfig, 'arg-puzzle-x', '0.1.0'>` que:
- Se registra en `packages/apps/src/catalog/arg-<nombre>/`
- Consume el `NetworkOrchestrator` para recibir eventos del mundo
- Expone su interfaz vía la cadena `edge-rest` + `edge-mcp` (o `edge-pubsub` para tiempo real)
- **Nunca** contiene lógica de dominio del juego (eso va en un *Lenguaje Derivado* de Capa 2)

---

## 2. ¿Qué es el "Tablero ARG"? Arquitectura de capas

Aquí necesitamos ser rigurosos con la pregunta estratégica de Network-Engine:

> ¿En qué capa pertenece?

Según [NETWORK_ENGINE.instructions.md](../INSTRUCTIONS/LAYER_1/NETWORK_ENGINE.instructions.md):

```text
Capa 0: TypeScript (metalenguaje anfitrión)
Capa 1: Network-Engine (plataforma: contratos, primitivas, plugins)
Capa 2: Lenguajes Derivados (reglas semánticas específicas)
Capa 3: Máquinas (instancias ejecutables bajo reglas de Capa 2)
Capa 4: Universos (datos en tiempo de ejecución)
```

### Mapeo del ARG sobre las capas

| Concepto ARG | Capa | Materialización |
| --- | --- | --- |
| El sistema de tipos de eventos, estados, puzzles | **Capa 2** | Un nuevo Language: `arg-lang` bajo `LANGUAGES/arg-lang/` |
| La definición de reglas del tablero (qué pasa si X) | **Capa 2** | `LanguageSemantics<ARGStates, ARGEvents>` |
| Una instancia corriendo del juego | **Capa 3** | Un `NetworkOrchestrator` ejecutando la máquina ARG |
| Los datos del juego (puzzles activos, jugadores, estados) | **Capa 4** | Universe gestionado por el Orchestrator |
| Las apps que ven los jugadores | **Apps** | Catálogo con entries ARG |
| Node-RED | **Edge** (nuevo) | Un adaptador de borde: `edge-nodered` |
| El VPS | **Infra** | Donde corre Docker con `gateway` + `hub` + apps ARG |

### Conclusión clave

**El Tablero ARG NO es una base de datos.** Es una **Máquina de Capa 3** corriendo bajo las reglas de un **Lenguaje de Capa 2** (`arg-lang`), con un **Universo de Capa 4** que contiene el estado del juego. Node-RED no reemplaza ninguna capa; se añade como un *adaptador de borde* para que los Game Masters puedan interactuar con la máquina visualmente.

---

## 3. Topología completa: cómo se ensambla

```text
                    ┌──────────────────────────────────┐
                    │         VPS (escrivivir)          │
                    │                                  │
                    │  ┌────────────────────────────┐  │
                    │  │  Docker Compose             │  │
                    │  │                            │  │
                    │  │  ┌──────────────────┐      │  │
                    │  │  │ Network-Engine    │      │  │
                    │  │  │ Composition Root  │      │  │
                    │  │  │                  │      │  │
                    │  │  │ createNetworkEngine()   │  │
                    │  │  │  ├─ core (Orchestrator)│  │  │
                    │  │  │  ├─ arg-lang (Capa 2) │  │  │
                    │  │  │  ├─ mongo (persist)   │  │  │
                    │  │  │  └─ pubsub (bridge)   │  │  │
                    │  │  └──────────┬───────┘      │  │
                    │  │             │              │  │
                    │  │  ┌──────────┴───────┐      │  │
                    │  │  │ Capa EDGE         │      │  │
                    │  │  │  ├ edge-rest      │      │  │
                    │  │  │  ├ edge-mcp       │      │  │
                    │  │  │  ├ edge-pubsub    │──────┼──┼──→ Apps jugadores
                    │  │  │  ├ edge-graphql   │      │  │
                    │  │  │  └ edge-nodered ◀─┼──────┼──┼──→ Node-RED
                    │  │  └──────────────────┘      │  │
                    │  │                            │  │
                    │  │  ┌──────────────────┐      │  │
                    │  │  │ MongoDB           │      │  │
                    │  │  └──────────────────┘      │  │
                    │  │                            │  │
                    │  │  ┌──────────────────┐      │  │
                    │  │  │ PubSub Hub        │      │  │
                    │  │  │ (Socket.IO)       │      │  │
                    │  │  └──────────────────┘      │  │
                    │  └────────────────────────────┘  │
                    └──────────────────────────────────┘

         Jugadores                        Game Masters
    ┌─────────────────┐              ┌────────────────────┐
    │ App ARG (PWA)    │              │ Node-RED Dashboard  │
    │ ← edge-pubsub → │              │ ← edge-nodered →   │
    │ eventos tiempo   │              │ flujos causales     │
    │ real del juego   │              │ del tablero ARG     │
    └─────────────────┘              └────────────────────┘
```

---

## 4. Node-RED: ¿Qué es en nuestra arquitectura?

Node-RED no es un competidor del core. Es un **adaptador de borde**. Su rol en la jerarquía:

### Opción A: `edge-nodered` como nuevo paquete edge

Siguiendo el patrón de [EDGE.instructions.md](../INSTRUCTIONS/LAYER_1/EDGE.instructions.md):

```text
edge-nodered consume core + pubsub.
Ningún paquete base importa edge-nodered.
```

Node-RED se conectaría al Hub Socket.IO existente (`edge-pubsub`) o directamente vía MQTT/WebSocket al Orchestrator. Expondría nodos custom de Node-RED que mapean a:

| Nodo Node-RED | Operación Network-Engine | Clasificación |
| --- | --- | --- |
| `arg-event-in` | `orchestrator.events$` (subscribe) | Resource (lectura de estado) |
| `arg-event-out` | `orchestrator.dispatch(event)` | Mutation (cambio de estado) |
| `arg-state-read` | `orchestrator.snapshot` | Resource |
| `arg-puzzle-trigger` | Dispatch evento de puzzle resuelto | Tool/Mutation |

### Opción B: Node-RED como consumidor puro del Hub

Más simple: Node-RED se conecta al PubSub Hub como un Bridge más (`createPubSubBridge`), escucha eventos `markPublishable()`, y sus flujos reaccionan. No necesita paquete edge dedicado; basta con un módulo Node-RED que hable Socket.IO con el protocolo `NetworkTransportEvent`.

### Decisión pendiente

Depende de cuánta "lógica causal" queramos que viva en Node-RED vs. en el `arg-lang` propio. Si Node-RED es solo un dashboard visual → Opción B. Si Node-RED define reglas del juego → Opción A con cuidado de no violar la Capa 2.

---

## 5. Distribución de Apps: ¿Cómo llegan a los jugadores?

Aquí hay tres modelos posibles, no excluyentes:

### Modelo 1: PWA servida desde el VPS

```text
App ARG → Vite/Bun build → static files → Nginx en VPS
WebSocket al Hub para eventos en tiempo real
```

- Ventaja: zero install para el jugador (URL en el navegador).
- Usa `@network-engine/browser` (adapter browser pendiente en la matriz).
- La app consume `edge-pubsub` vía `socket.io-client` desde el navegador.

### Modelo 2: App nativa empaquetada (Capacitor/Tauri)

```text
App ARG → Capacitor wrap → .apk / .ipa
WebSocket al VPS público
```

- Ventaja: presencia en dispositivo, notificaciones push.
- Más costoso de mantener y distribuir.

### Modelo 3: Apps efímeras / interfaces disfrazadas

Para un ARG esto es oro: la app **no parece** una app de juego.

```text
"Intranet corporativa" → en realidad es un puzzle ARG
"Bot de Telegram" → en realidad dispara eventos al Orchestrator
"QR en la calle" → abre una PWA que lee el estado del universo
```

Cada una de estas "interfaces" es simplemente una `App` diferente en el catálogo, con su propio `DomainContract` que proyecta solo la porción del universo que ese jugador debe ver.

---

## 6. Identificación de Incertidumbres (Fase 2 del ASI Mode)

| # | Incertidumbre | Impacto | Necesitamos |
| --- | --- | --- | --- |
| U1 | ¿Qué protocolo usa el equipo externo para conectarse al VPS? (REST, WS, MQTT) | Define si necesitamos `edge-nodered` o basta con `edge-pubsub` | Material del equipo |
| U2 | ¿Las apps se sirven como PWA o se empaquetan? | Define si necesitamos `@network-engine/browser` ahora | Decisión de producto |
| U3 | ¿Node-RED ejecuta lógica causal del juego o solo monitoriza? | Define si viola Capa 2 o es puro edge | Diseño del tablero |
| U4 | ¿Cuántas apps simultáneas? ¿Cuántos jugadores? | Define topología del PubSub Hub (uno o federado) | Escala estimada |
| U5 | ¿El `arg-lang` existe ya o hay que diseñarlo desde cero? | Es el trabajo más pesado (Capa 2 completa) | Estado del arte |
| U6 | ¿El VPS tiene Docker? ¿Qué recursos? | Define si usamos la topología Docker de ADR 0008 | Specs del VPS |
| U7 | ¿Qué define el equipo externo exactamente? ¿Los flujos de Node-RED? ¿Las apps? ¿El game design? | Define fronteras de responsabilidad | Su material |

---

## 7. Próximos pasos (Condicionados al material)

1. **Recibir y analizar el material del equipo externo** — anclar las incertidumbres U1-U7.
2. **Decidir si Node-RED es Edge puro o Capa 2** — esto es la decisión arquitectónica más importante.
3. **Spike: `arg-lang` mínimo** — definir `LanguageSemantics<ARGStates, ARGEvents>` con al menos un puzzle de ejemplo.
4. **Spike: conectividad VPS** — verificar que el PubSub Hub funciona sobre red pública (TLS, auth, NAT traversal).
5. **Prototipo de App ARG** — una PWA mínima en el catálogo que consuma eventos del Orchestrator.

---

*Dossier abierto. Esperando material del equipo externo para transicionar a Fase 3 (Creación de líneas de trabajo).*
