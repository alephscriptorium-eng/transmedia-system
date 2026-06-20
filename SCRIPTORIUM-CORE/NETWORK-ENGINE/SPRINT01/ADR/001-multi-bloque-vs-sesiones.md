# ADR-001 — Multi-bloque vs sesiones encadenadas

**Estado:** propuesto  
**Fecha:** 2026-06-20  
**Contexto:** [`../GAME-XZZX/index.md`](../GAME-XZZX/index.md) · backlog F1.3  
**Spec:** [`../../ENGINE-XZZX/Juego-spec-plan.md`](../../ENGINE-XZZX/Juego-spec-plan.md)

---

## Problema

GAME-XZZX necesita hilar XZ (mito) y ZX (veredicto) en el tiempo sin colapsarlos en un mismo turno Cohen. Dos patrones existen en el ecosistema:

1. **Multi-bloque** (estilo SOLVE_ET_COAGULA): bloque force → bloque XZ → bloque ZX → bloque síntesis en una sesión publicable.
2. **Sesiones encadenadas** (`nengine session`): commit con `[XZ]` → nueva sesión con `[ZX]` → tercera con mediador.

---

## Opción A — Multi-bloque SOLVE_ET_COAGULA

| Pros | Contras |
|------|---------|
| Par conversación + Transmedia en un artefacto | Requiere orquestador de juego nuevo |
| Alineado con demo α/β ya simuladas | Rompe regla tablero monolítico actual |
| Publicación dual natural | Más schema (`transmedia.json`, bloques en disco) |

**Recomendación inicial:** A para GAME-XZZX publicación dual.

---

## Opción B — Sesiones encadenadas (`nengine session`)

| Pros | Contras |
|------|---------|
| Reutiliza CLI tablero existente | Par publicable requiere empaquetado manual |
| Respeta presupuesto Cohen por turno | Trazabilidad multi-sesión más difusa |
| Menor cambio en runtime | Menos coherente con carrusel Transmedia |

**Recomendación inicial:** B para tablero Cohen monolítico (forces-cohen-ae, eval 03–05).

---

## Decisión

**Pendiente** — implementación Sprint 02. Ver [`../backlog.md`](../backlog.md) F2.1, F2.5.

---

## Consecuencias

- Si A: implementar `nengine game xzzx` + validador XZ⊕ZX por bloque.
- Si B: extender `nengine session` con handoff semántico entre commits.
- Híbrido posible: B en tablero live, A en pipeline publicación Transmedia.
