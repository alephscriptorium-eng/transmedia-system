# Code review — SPRINT01 pre-refactor

**Fecha:** 2026-06-20  
**Alcance:** estado documental AGI ∩ rude-bot + GAME-XZZX antes del refactor de árbol  
**Charter post-refactor:** [`README.md`](README.md)

---

## Crítico (estructura)

| # | Problema | Resolución |
|---|----------|------------|
| C1 | SPRINT01 sin índice raíz | ✅ `README.md` |
| C2 | `A_BETTER_IDEA.md` mal ubicado | ✅ `archive/monkey-mapa-mesa.md`; original eliminado |
| C3 | Sin constitución de juego | ✅ `GAME-XZZX/index.md` |
| C4 | Tres capas sin jerarquía (Juego-spec, demo, Engine-spec) | ✅ enlaces cruzados en README |

---

## Importante (consistencia)

| # | Problema | Resolución |
|---|----------|------------|
| I1 | Terminología mixta faro / Transmedia | ✅ pasada terminología en demo/README |
| I2 | Modo operativo no documentado en sprint | ✅ `MODO-OPERATIVO.md` |
| I3 | Backlog mezcla épicas producto e infra NE | ✅ `backlog.md` split S01/S02 |
| I4 | Iteraciones planas 00–05 | ✅ `iterations/alpha|beta/` |
| I5 | Demo α Force A vs scaffold tablero A+E | ✅ declarado en MODO-OPERATIVO |

---

## Menor (higiene)

| # | Problema | Resolución |
|---|----------|------------|
| M1 | `transmedia.json` sin schema | ✅ `schema/transmedia.json.example` |
| M2 | Sin ADR multi-bloque vs sesiones | ✅ `ADR/001-multi-bloque-vs-sesiones.md` (propuesto) |
| M3 | TRANSMEDIA-SYSTEM/index.md no enlaza SPRINT01 | Fuera de alcance este refactor |

---

## Lo que está bien (no tocado)

- Par dual conversación + Transmedia (α, β) con voces XZ/ZX en bloques separados
- Producto «Scriptorium vende Transmedia» en demo PO
- Reglas Cohen (XZ ⊕ ZX) repetidas de forma consistente
- Referencias a anclas reales en `network-engine/engines/`

---

## Referencias externas (enlace only)

- [`../../ENGINE-XZZX/Juego-spec-plan.md`](../../ENGINE-XZZX/Juego-spec-plan.md)
- [`../../ENGINE-XZZX/Engine-spec-plan.md`](../../ENGINE-XZZX/Engine-spec-plan.md)
- [`../../../../network-engine/aleph-context/sessions/2026-06-20-agi-rudebot-first/`](../../../../network-engine/aleph-context/sessions/2026-06-20-agi-rudebot-first/)
