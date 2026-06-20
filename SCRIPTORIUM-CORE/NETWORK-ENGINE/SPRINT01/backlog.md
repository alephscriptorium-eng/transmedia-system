# SPRINT01 — Backlog

**Horizonte:** Sprint 01 (deps) → Sprint 02–04 (épicas GAME)  
**Charter:** [`README.md`](README.md)

---

## S01-deps — network-engine (bloqueante demo ejecutable)

Dependencia técnica S01. Detalle en [`../../ENGINE-XZZX/Engine-spec-plan.md`](../../ENGINE-XZZX/Engine-spec-plan.md).

| ID | Item | Pri | Repo |
|----|------|-----|------|
| S01.1 | `as_posix()` en segment scripts + template; regenerar manifests XZ/ZX | P0 | network-engine |
| S01.2 | Conteo 9 engines (no 10) en CHANGELOG, INDICE, PLAN, RUNBOOK | P0 | network-engine |
| S01.3 | `nengine catalog sync` + `nengine build` → prensa única fuente | P0 | network-engine |
| S01.4 | Commits granulares (~7–8) trazabilidad XZ/ZX | P0 | network-engine |
| S01.5 | `pytest` 20/20 verde | P0 | network-engine |
| S01.6 | Scaffold aleph-context sync (loadouts, profiles upstream) | P1 | network-engine |
| S01.7 | `network_engine/cache/` fetch + viaje.json (F4.1) | P0 | network-engine |

---

## S02-DECK — Integración cloud-router (transmedia-system TS)

Programa DECK → Network-Engine monorepo. Detalle en [`DOSSIERS/cloud-router-integration-plan.md`](../../DOSSIERS/cloud-router-integration-plan.md).

| ID | Item | Pista | Repo |
|----|------|-------|------|
| D1 | LICENSE + ADR-002 | MT-L | transmedia-system |
| D2 | Monorepo scaffold | MT-S | transmedia-system |
| D3 | Fase 0–1 llm-runtime | MT-0, MT-1 | transmedia-system |
| D4 | edge-openrouter + edge-llm-fs | MT-2a, MT-2b | transmedia-system |
| D5 | App deck paridad `bun run watch` | MT-4 | transmedia-system |
| D6 | Ecosystem sampling bridge | MT-3 | transmedia-system |

---

## S02-epics — GAME-XZZX (transmedia-system)

Opportunities → Features. Repo destino: `transmedia-system` salvo orquestador/caché (network-engine).

### Opportunities

| ID | Opportunity | Repo |
|----|-------------|------|
| O1 | Par publicable: conversación + Transmedia | transmedia-system |
| O2 | Juego multi-bloque ejecutable | network-engine |
| O3 | Mecánica `linea-aleph` | network-engine |
| O4 | Patrocinio / calendario editorial | transmedia-system |
| O5 | Ingest semillas (raw → index) | network-engine |

---

### E1 — Constitución

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F1.1 | `GAME-XZZX/index.md` | P0 | transmedia-system |
| F1.2 | `block-{N}.md` + `transmedia.json` | P0 | transmedia-system |
| F1.3 | ADR multi-bloque vs sesiones encadenadas | P0 | transmedia-system |
| F1.4 | Glosario: rellenar, hilar, rayo enciclopédico | P1 | transmedia-system |

---

### E2 — Orquestador

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F2.1 | `nengine game xzzx start --seed <text>` | P0 | network-engine |
| F2.2 | Validador XZ ⊕ ZX bloques distintos | P0 | network-engine |
| F2.3 | Pipeline 4 bloques + handoff semántico | P0 | network-engine |
| F2.4 | `engines-active.json` por bloque | P1 | network-engine |
| F2.5 | Sesiones encadenadas (alternativa) | P2 | network-engine |

---

### E3 — Publicación Transmedia

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F3.1 | Plantilla → carrusel conversación | P0 | transmedia-system |
| F3.2 | Plantilla → carrusel Transmedia | P0 | transmedia-system |
| F3.3 | Generador `transmedia.json` desde bloques | P1 | transmedia-system |
| F3.4 | Export OG / storyboard reels | P2 | transmedia-system |
| F3.5 | Pareado automático en commit | P1 | transmedia-system |

---

### E4 — linea-aleph

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F4.1 | `network_engine/cache/` fetch + viaje.json | P0 | network-engine |
| F4.2 | Hook `pairs_with: linea-aleph` | P1 | network-engine |
| F4.3 | Etiqueta mutilación corpus en exports | P0 | network-engine |
| F4.4 | Semillas ontology (demarcación, Ilustración) | P2 | network-engine |

---

### E5 — Contenido

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F5.1 | Calendario 4 iteraciones piloto | P1 | transmedia-system |
| F5.2 | Ingest raw → segmentador | P2 | network-engine |
| F5.3 | Prompt-tests 06–08 | P1 | network-engine |
| F5.4 | Reviews por iteración | P1 | network-engine |

---

### E6 — Ecosistema (ASI)

| ID | Feature | Pri | Repo |
|----|---------|-----|------|
| F6.1 | Submodule map en `init.sh` | P2 | transmedia-system |
| F6.2 | Puente SOLVE_ET_COAGULA ↔ GAME-XZZX | P2 | transmedia-system |
| F6.3 | `aleph-lang` IMPACT_FORCE / absorbForce | P3 | network-engine |

---

## Roadmap

| Sprint | Entregable |
|--------|------------|
| S02 | 1 iteración CLI + par Transmedia manual |
| S03 | Publicación dual piloto en redes |
| S04 | 4 iteraciones/mes + ingest semillas |

---

## Métricas piloto

| Métrica | Target |
|---------|--------|
| Semilla → par publicado | < 4 h humano-asistido |
| Tráfico capa Transmedia / feed | ≥ 15% |
| Violaciones XZ⊕ZX mismo bloque | 0 |
| Exports con etiqueta mutilación corpus | 100% |

---

## Fuera de alcance

- XZ + ZX en mismo bloque
- Tasks (Sprint Planning)
- Submodules automáticos (ASI)

---

Siguiente: Modo Plan (ASI) para F2.1–F2.3 → tasks + [`ADR/001-multi-bloque-vs-sesiones.md`](ADR/001-multi-bloque-vs-sesiones.md).
