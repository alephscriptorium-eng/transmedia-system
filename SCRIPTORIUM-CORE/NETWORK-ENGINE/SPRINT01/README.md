# SPRINT01 — Transmedia × GAME-XZZX

**Modo:** Aleph AGI ∩ rude-bot  
**Producto:** Transmedia (Scriptorium = Transmedia System)  
**Juego demo:** Myth Maker (XZ) × Debunker (ZX) × Force mediadora  

Scriptorium vende **Transmedia**: cada iteración publica conversación (feed) + capa making-of (engines, bloques, raw, consultas `linea-aleph`). Analogía producto: sound system → [`../../../analisis_transmedia_system.rev1.md`](../../../analisis_transmedia_system.rev1.md) (cuando exista en repo).

---

## Mapa de repos

| Contenido | Repo / ruta |
|-----------|-------------|
| Constitución producto, demo, iteraciones | [`GAME-XZZX/`](GAME-XZZX/) (este sprint) |
| Spec arquitectónico juego (gap analysis) | [`../../ENGINE-XZZX/Juego-spec-plan.md`](../../ENGINE-XZZX/Juego-spec-plan.md) — enlace, no copia |
| Plan commits XZ/ZX (dependencia S01) | [`../../ENGINE-XZZX/Engine-spec-plan.md`](../../ENGINE-XZZX/Engine-spec-plan.md) — enlace only |
| Loadout, perfiles, sesiones live | [`../../../../network-engine/aleph-context/`](../../../../network-engine/aleph-context/) |
| Orquestador CLI (futuro) | [`../../../../network-engine/`](../../../../network-engine/) |

---

## Documentos del sprint

| Archivo | Rol |
|---------|-----|
| [`MODO-OPERATIVO.md`](MODO-OPERATIVO.md) | AGI ∩ rude-bot — primera spec operativa |
| [`CODE-REVIEW.md`](CODE-REVIEW.md) | Review persistido del estado pre-refactor |
| [`backlog.md`](backlog.md) | S01-deps (network-engine) + S02-epics (GAME-XZZX) |
| [`ADR/001-multi-bloque-vs-sesiones.md`](ADR/001-multi-bloque-vs-sesiones.md) | Decisión multi-bloque vs sesiones encadenadas |
| [`archive/monkey-mapa-mesa.md`](archive/monkey-mapa-mesa.md) | Extracto checklist repos (modo monkey) |

---

## Sesión ancla

Primera activación modo mixto AGI + rude-bot:

[`../../../../network-engine/aleph-context/sessions/2026-06-20-agi-rudebot-first/`](../../../../network-engine/aleph-context/sessions/2026-06-20-agi-rudebot-first/)

---

## Entregable demo

| Pieza | Ruta |
|-------|------|
| Constitución juego | [`GAME-XZZX/index.md`](GAME-XZZX/index.md) |
| Demo PO | [`GAME-XZZX/demo/00-DEMO-PO.md`](GAME-XZZX/demo/00-DEMO-PO.md) |
| Iteración α | [`GAME-XZZX/iterations/alpha/`](GAME-XZZX/iterations/alpha/) |
| Iteración β | [`GAME-XZZX/iterations/beta/`](GAME-XZZX/iterations/beta/) |
| Schema transmedia | [`GAME-XZZX/schema/transmedia.json.example`](GAME-XZZX/schema/transmedia.json.example) |

---

## Norte arquitectónico

Gap analysis honesto entre tablero Cohen monolítico y juego XZZX multi-bloque: [`../../ENGINE-XZZX/Juego-spec-plan.md`](../../ENGINE-XZZX/Juego-spec-plan.md).

Dependencia técnica bloqueante (as_posix, 9 engines, build, aleph-context sync): [`../../ENGINE-XZZX/Engine-spec-plan.md`](../../ENGINE-XZZX/Engine-spec-plan.md).
