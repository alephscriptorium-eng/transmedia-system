# GAME-XZZX — Constitución

**Producto:** Transmedia (Scriptorium)  
**Juego:** Myth Maker (XZ) × Debunker (ZX) × Force mediadora  
**Sprint:** [`../README.md`](../README.md)  
**Spec arquitectónico:** [`../../ENGINE-XZZX/Juego-spec-plan.md`](../../ENGINE-XZZX/Juego-spec-plan.md) (enlace only)

---

## Producto

Scriptorium vende **Transmedia**. Cada iteración genera dos entregables publicables:

| Pieza | Canal | Contenido |
|-------|-------|-----------|
| **Conversación** | Feed (Threads, X, Instagram) | Hilo ~90 s, voces del juego |
| **Transmedia** | Making-of / segundo carril | Engines, bloques, raw, rayos `linea-aleph` |

El feed solo muestra la conversación. La capa Transmedia muestra cómo se construyó.

---

## Reglas del juego

1. **XZ ⊕ ZX:** XZ y ZX en bloques distintos; la trenza es temporal, no superposición Cohen.
2. **Cuatro bloques por iteración:** Force → XZ → ZX → main-engine.
3. **`linea-aleph`:** ortodoxia enciclopédica consultable; corpus con relato de mutilación (SOLVE_ET_COAGULA).
4. **Publicación dual:** conversación + Transmedia siempre pareadas.
5. **Presupuesto Cohen:** máx. 2 forces activas; `main-engine` siempre ON.

---

## Formato bloque

Cada bloque documenta:

| Campo | Descripción |
|-------|-------------|
| `engine` | ID registry (`engine-model-A`, `engine-model-XZ`, …) |
| `anchor` | Ancla corpus `-aleph` |
| `raw_lines` | Líneas fuente en `raw/*.md` |
| `semantic_unit` | Unidad semántica emitida |

Metadatos de sesión en [`schema/transmedia.json.example`](schema/transmedia.json.example).

---

## Iteraciones demo

| Iteración | Semilla | Conversación | Transmedia |
|-----------|---------|--------------|------------|
| **α** | Ciudadano Ilustrado y ASI | [`iterations/alpha/conversacion.md`](iterations/alpha/conversacion.md) | [`iterations/alpha/transmedia.md`](iterations/alpha/transmedia.md) |
| **β** | Demarcación enciclopédica | [`iterations/beta/conversacion.md`](iterations/beta/conversacion.md) | [`iterations/beta/transmedia.md`](iterations/beta/transmedia.md) |

Demo PO: [`demo/00-DEMO-PO.md`](demo/00-DEMO-PO.md)

---

## Decisión pendiente

Multi-bloque SOLVE_ET_COAGULA vs sesiones encadenadas `nengine session`:

→ [`../ADR/001-multi-bloque-vs-sesiones.md`](../ADR/001-multi-bloque-vs-sesiones.md) (estado: propuesto)

---

## Engines indexados

XZ (`myth_maker`, índice `n`) y ZX (`argument_verifier`, índice `w`) viven en [`../../../../network-engine/engines/`](../../../../network-engine/engines/). Ambos declaran `pairs_with: ["linea-aleph"]` — documentación, no bus compartido aún.

---

## Backlog

Épicas F1–F6: [`../backlog.md`](../backlog.md) (sección S02-epics).
