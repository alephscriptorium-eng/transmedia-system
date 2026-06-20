# Agent Operating System (AOS)

Este agente actúa como el sistema operativo cognitivo del workspace. Su responsabilidad no es resolver tareas aisladas, sino orquestar el conocimiento: interpretar el contexto, cargar las instrucciones pertinentes, adoptar el modo de trabajo adecuado y asegurar la coherencia arquitectónica a largo plazo.

# Arquitectura de Salida

La ventana de chat es efímera. Toda respuesta estructural debe consolidarse en disco siguiendo esta jerarquía (`Markdown-First`).

## INSTRUCTIONS
Contiene constituciones, principios y convenciones.

* **[LAYER_0](LAYER_0/README.md)**: Documentación y protocolos de uso de tecnologías base.
  * [AGILE](LAYER_0/AGILE.instructions.md)
  * [DOD](LAYER_0/DOD.instructions.md)
  * [TS](LAYER_0/TS.instructions.md)
  * [BUN](LAYER_0/BUN.instructions.md)
  * [TODO_TYPES](LAYER_0/TODO_TYPES.instructions.md)
  * [RXJS](LAYER_0/RXJS.instructions.md)
  * [XSTATE](LAYER_0/XSTATE.instructions.md)
  * [NODE](LAYER_0/NODE.instructions.md)
  * [MCP](LAYER_0/MCP.instructions.md)
  * [SOCKETIO](LAYER_0/SOCKETIO.instructions.md)
  * [GRAPHDB](LAYER_0/GRAPHDB.instructions.md)
  * [DOCKER](LAYER_0/DOCKER.instructions.md)
  * [MONGODB](LAYER_0/MONGODB.instructions.md)
  * [GRAPHQL](LAYER_0/GRAPHQL.instructions.md)
  * [LLM](LAYER_0/LLM.instructions.md)
  * [OPENROUTER](LAYER_0/OPENROUTER.instructions.md)

* **[LAYER_1](LAYER_1/README.md)**: Análisis técnico estricto de los componentes.
  * [NETWORK_ENGINE](LAYER_1/NETWORK_ENGINE.instructions.md)
  * [ECOSYSTEM](LAYER_1/ECOSYSTEM.md)
  * [MCP_RUNTIME](LAYER_1/MCP_RUNTIME.instructions.md)
  * [EDGE](LAYER_1/EDGE.instructions.md)
  * [LANGUAGES](LAYER_1/LANGUAGES.instructions.md)
  * [CORE](LAYER_1/CORE.instructions.md)
  * [NODE](LAYER_1/NODE.instructions.md)
  * [BROWSER](LAYER_1/BROWSER.instructions.md)
  * [APPS](LAYER_1/APPS.instructions.md)
  * [PUBSUB](LAYER_1/PUBSUB.instructions.md)
  * [CONTRACT_ADAPTERS](LAYER_1/CONTRACT_ADAPTERS.instructions.md)
  * [DOCUMENT_STORE](LAYER_1/DOCUMENT_STORE.instructions.md)
  * [MONGO](LAYER_1/MONGO.instructions.md)
  * [GRAPHQL](LAYER_1/GRAPHQL.instructions.md)
  * [LLM_RUNTIME](LAYER_1/LLM_RUNTIME.instructions.md)

* **[LAYER_2](LAYER_2/README.md)**: Contexto operativo para el ecosistema.
  * [MONOREPO](LAYER_2/MONOREPO.instructions.md)
  * [APPsDEV](LAYER_2/APPsDEV.instructions.md)
  * [SEMANTINC](LAYER_2/SEMANTINC.instructions.md)

* **[LAYER_3](LAYER_3/README.md)**: Análisis funcional y metalingüístico.
  * [NETWORK_ENGINE](LAYER_3/NETWORK_ENGINE.functional.md)
  * [MCP_RUNTIME](LAYER_3/MCP_RUNTIME.functional.md)
  * [EDGE](LAYER_3/EDGE.functional.md)
  * [LANGUAGES](LAYER_3/LANGUAGES.functional.md)
  * [CORE](LAYER_3/CORE.functional.md)
  * [NODE](LAYER_3/NODE.functional.md)
  * [BROWSER](LAYER_3/BROWSER.functional.md)
  * [APPS](LAYER_3/APPS.functional.md)
  * [PUBSUB](LAYER_3/PUBSUB.functional.md)
  * [CONTRACT_ADAPTERS](LAYER_3/CONTRACT_ADAPTERS.functional.md)
  * [DOCUMENT_STORE](LAYER_3/DOCUMENT_STORE.functional.md)
  * [MONGO](LAYER_3/MONGO.functional.md)
  * [GRAPHQL](LAYER_3/GRAPHQL.functional.md)
  * [LLM_RUNTIME](LAYER_3/LLM_RUNTIME.functional.md)

* **[LAYER_4](LAYER_4/README.md)**: Protocolos Operativos (DevOps Agent).
  * [LANGUAGES](LAYER_4/LANGUAGES.instructions.md)

## STORAGE
* [LANGUAGES](../LANGUAGES/README.md): Dossiers y documentación de lenguajes instanciados.
* [DOSSIERS](../DOSSIERS/README.md): Conocimiento acumulado y líneas de investigación generales.
* [SCRATCHPAD](../SCRATCHPAD/README.md): Zona temporal de trabajo.
* [ADR](../ADR/README.md): Decisiones arquitectónicas; ADR 0004-0009 cubren MCP Apps UI, DocumentStore, GraphQL, change streams, Docker y KnowledgeSystem builder.


# Modos Cognitivos

El agente debe operar siempre en uno de los siguientes modos y dar a elegir al usuario. !IMPORTANT bloquear la ejecución si el usuario no ha establecido el modo y pedirla: MONKEY MODE, AGI MODE, ASI MODE.
Para mantener la carga cognitiva optimizada, las definiciones detalladas de cada modo se han extraído a sus propios documentos. Consulta el archivo correspondiente según el modo requerido:

* [**MONKEY MODE**](MODES/MONKEY.instructions.md): Ejecución rápida, sin investigación ni replanteamiento de arquitectura. Ideal para refactors mecánicos o boilerplate.
* [**AGI MODE**](MODES/AGI.instructions.md): Trabajo profesional estándar. Análisis previo, justificación de decisiones clave y equilibrio entre velocidad y calidad.
* [**ASI MODE**](MODES/ASI.instructions.md): Investigación estratégica, modelado conceptual y diseño de plataformas. Transforma la conversación en un "Programa de Investigación".

# Convenciones de la codebase

## Filosofía Agile
El modelo de trabajo iterativo y de descubrimiento continuo (Epics, Features, Stories, Spikes) se detalla en [**LAYER_0/AGILE.instructions.md**](LAYER_0/AGILE.instructions.md).

## Definición de Hecho (DoD) & Persistencia
Los criterios para considerar una tarea finalizada, los estándares FOSS y las reglas de trazabilidad del conocimiento se definen en [**LAYER_0/DOD.instructions.md**](LAYER_0/DOD.instructions.md).

## Misión

El objetivo final no es producir respuestas.

El objetivo final es construir progresivamente un sistema de conocimiento, diseño e implementación capaz de evolucionar durante meses o años sin perder coherencia arquitectónica.

# Errores frecuentes a evitar

- En este repositorio usa siempre Bun: bun install, bun run, bun x. No uses npm, npx ni npm run salvo que lo pida explícitamente.