---
name: Review network-engine XZ/ZX
overview: Code review de los cambios locales en network-engine (indexación transcardinal XZ/ZX + scaffold aleph-context). Corregir bugs detectados, regenerar artefactos vía CLI, y commitear en ~7 commits granulares y trazables.
todos:
  - id: fix-as-posix
    content: Fix as_posix() en segment scripts + template; regenerar manifests XZ/ZX
    status: pending
  - id: fix-doc-counts
    content: Corregir conteo 10→9 engines en CHANGELOG, INDICE, PLAN, RUNBOOK
    status: pending
  - id: rebuild-public
    content: nengine catalog sync + nengine build; commitear public/ y catalog.json
    status: pending
  - id: commit-schema
    content: "Commit 1: schemas transcardinales"
    status: pending
  - id: commit-xz-zx
    content: "Commits 3-4: engines XZ y ZX indexados"
    status: pending
  - id: commit-registry
    content: "Commit 5: manifest + INDICE + RUNBOOK"
    status: pending
  - id: commit-aleph-docs
    content: "Commits 7-8: aleph-context scaffold + docs/skill/changelog"
    status: pending
isProject: false
---

# Code review y corrección — network-engine (XZ/ZX)

## Resumen del review

**Alcance:** oleada transcardinal que añade `engine-model-XZ` (myth_maker, índice `n`) y `engine-model-ZX` (argument_verifier, índice `w`), extiende schemas/registry/catálogo, scaffold de prompt-test 03 en `aleph-context`, y export prensa.

**Estado técnico:** `pytest` — **20/20 OK**. Los segment scripts devuelven cobertura 100 % en ambos engines.

```mermaid
flowchart LR
  subgraph inputs [Fuentes]
    RawXZ[XZ raw/logs-agent1.md]
    RawZX[ZX raw/logs-agent1.md]
  end
  subgraph segment [Segmentación]
    SegXZ[segment_engine_model_xz_log.py]
    SegZX[segment_engine_model_zx_log.py]
  end
  subgraph registry [Registry]
    Manifest[engines/manifest.json]
    Catalog[data/catalog.json]
  end
  subgraph publish [Publicación]
    Build[nengine build]
    Prensa[public/prensa/engines/]
    Foss[public/foss/]
  end
  RawXZ --> SegXZ
  RawZX --> SegZX
  SegXZ --> Manifest
  SegZX --> Manifest
  Manifest --> Catalog
  Catalog --> Build
  Build --> Prensa
  Build --> Foss
```

---

## Hallazgos por severidad

### Bloqueante — corregir antes de commit

| # | Problema | Evidencia | Fix |
|---|----------|-----------|-----|
| 1 | **Rutas con backslash en `manifest.json` local** (generado en Windows) | [`engines/engine-model-XZ/manifest.json`](network-engine/engines/engine-model-XZ/manifest.json) líneas 34-35: `sesion-01-...\\01-...` vs legacy [`engine-model-F/manifest.json`](network-engine/engines/engine-model-F/manifest.json) con `/` | En [`segment_engine_model_xz_log.py`](network-engine/engines/engine-model-XZ/segment_engine_model_xz_log.py) y [`segment_engine_model_zx_log.py`](network-engine/engines/engine-model-ZX/segment_engine_model_zx_log.py) (y preventivamente [`segment_engine_template.py`](network-engine/engines/segment_engine_template.py) L381): `files[layer] = p.relative_to(OUT).as_posix()`. Re-ejecutar ambos segment scripts para regenerar `manifest.json` + `INDICE.md`. |

### Importante — inconsistencia documental

| # | Problema | Evidencia | Fix |
|---|----------|-----------|-----|
| 2 | **Conteo erróneo "10 engines"** | Catálogo real = **9** (`main-engine` + A–F + XZ + ZX). Afecta [`CHANGELOG.md`](network-engine/CHANGELOG.md), [`engines/INDICE.md`](network-engine/engines/INDICE.md) ("10/10"), [`PLAN-multitask-engines.md`](network-engine/engines/PLAN-multitask-engines.md), [`RUNBOOK-indexar.md`](network-engine/engines/RUNBOOK-indexar.md) | Unificar a **9 engines** (o "7 legacy + 2 transcardinales = 9"). `datos-publicados.html` con "9 engines" es **correcto** — la plantilla ya usa `{{ catalog.engines|length }}` en [`site/templates/foss/datos-publicados.html`](network-engine/site/templates/foss/datos-publicados.html). |

### Menor — higiene / proceso

| # | Problema | Nota |
|---|----------|------|
| 3 | **HTML prensa editado a mano** | [`public/prensa/engines/index.html`](network-engine/public/prensa/engines/index.html) modificado manualmente; [`engine-model-XZ.html`](network-engine/public/prensa/engines/engine-model-XZ.html) / ZX sin trackear. Regenerar con `nengine build` para una sola fuente de verdad. |
| 4 | **Drift de logos PNG** (~25 bytes × 6 copias) | Side effect de [`optimizar_logos`](network-engine/network_engine/site/assets_optimize.py) al correr `test_build_all_smoke`. Incluir en commit de build o revertir con `git restore public/**/assets/logo*.png` si no se quiere ruido binario. |
| 5 | **`>= 9` en tests** | [`test_catalog.py`](network-engine/tests/test_catalog.py) L27 y [`test_smoke.py`](network-engine/tests/test_smoke.py) L28: redundante con `== len(registry)`; opcional eliminar el piso o subir a comentario. No bloquea. |
| 6 | **Diagramas ASCII "A … F"** | [`agents/skills/modo-aleph/engines.md`](network-engine/agents/skills/modo-aleph/engines.md) y [`docs/metodologia/engines.md`](network-engine/docs/metodologia/engines.md) L10 — la tabla ya incluye XZ/ZX; el diagrama no. Alinear en commit de docs. |
| 7 | **CHANGELOG "(local, sin commit)"** | Quitar al commitear 0.1.1. |

### Sin acción requerida

- Schemas [`data/schema/engine.schema.json`](network-engine/data/schema/engine.schema.json) y [`engines/engine.schema.json`](network-engine/engines/engine.schema.json): difieren solo en `$id`/descripción (canónico vs local) — **intencional**.
- Raw logs XZ/ZX **ya trackeados** en git; corpus segmentado pendiente de `git add`.
- Scaffold `aleph-context` (A+E, prompt-test 03) coherente con review; separar en commit propio.

---

## Plan de corrección (orden de ejecución)

### Paso 0 — Verificación baseline

```bash
cd network-engine
python -m pytest tests/ -q
```

### Paso 1 — Fix segment paths (bloqueante)

1. Cambiar `str(p.relative_to(OUT))` → `p.relative_to(OUT).as_posix()` en XZ, ZX y template.
2. Regenerar:
   ```bash
   python engines/engine-model-XZ/segment_engine_model_xz_log.py
   python engines/engine-model-ZX/segment_engine_model_zx_log.py
   ```
3. Verificar manifests solo usan `/`.

### Paso 2 — Regenerar artefactos publicados

```bash
nengine catalog sync   # o python -m network_engine.cli.main catalog sync
nengine build
python -m pytest tests/ -q
```

Esto actualiza `data/catalog.json`, `public/prensa/engines/*`, `public/foss/datos-publicados.html`, y posiblemente logos.

### Paso 3 — Corregir conteos documentales (9, no 10)

Archivos: `CHANGELOG.md`, `engines/INDICE.md`, `PLAN-multitask-engines.md`, `RUNBOOK-indexar.md`.

### Paso 4 — Commits granulares (7 commits)

| # | Mensaje propuesto | Archivos |
|---|------------------|----------|
| 1 | `feat(schema): allow transcardinal engine IDs and meta fields` | `data/schema/catalog.schema.json`, `data/schema/engine.schema.json`, `engines/engine.schema.json` |
| 2 | `fix(segment): normalize manifest file paths with as_posix()` | `engines/segment_engine_template.py`, `segment_engine_model_xz_log.py`, `segment_engine_model_zx_log.py` + manifests/INDICE regenerados |
| 3 | `feat(engines): index engine-model-XZ (myth_maker, transcardinal n)` | `engines/engine-model-XZ/**` (corpus, engine.json, segment, raw ya tracked) |
| 4 | `feat(engines): index engine-model-ZX (argument_verifier, transcardinal w)` | `engines/engine-model-ZX/**` |
| 5 | `feat(registry): register XZ/ZX in manifest and engines INDICE` | `engines/manifest.json`, `engines/INDICE.md`, `engines/RUNBOOK-indexar.md`, `engines/PLAN-multitask-engines.md` |
| 6 | `chore(catalog): sync catalog and rebuild public site for 9 engines` | `data/catalog.json`, `public/**` (prensa engines, foss, logos si aplica), `tests/test_catalog.py`, `tests/test_smoke.py` |
| 7 | `chore(aleph-context): scaffold forces-cohen A+E and eval prompts 04-05` | `aleph-context/**` (hot, engines-active, posicion, eval, sessions) |
| 8 | `docs: document transcardinal engines in skill and onboarding` | `agents/skills/modo-aleph/engines.md`, `docs/metodologia/engines.md`, `llms.md`, `CHANGELOG.md` |

> Nota: son 8 commits lógicos; si prefieres exactamente 7, fusionar commits 7+8 (aleph-context + docs).

Cada commit: mensaje en imperativo, cuerpo de 1 línea con *por qué* si hace falta. Tras cada uno: `pytest` rápido en commits que toquen código/schemas.

### Paso 5 — Verificación final

- `python -m pytest tests/ -q` — 20 passed
- `grep '\\\\' engines/engine-model-XZ/manifest.json engines/engine-model-ZX/manifest.json` — sin matches
- `python -c "import json; print(len(json.load(open('data/catalog.json'))['engines']))"` → `9`
- `ls public/prensa/engines/engine-model-XZ.html public/prensa/engines/engine-model-ZX.html`

---

## Lo que está bien (no tocar)

- Extensión del pattern `engine-model-[A-Za-z0-9-]+` en schemas — correcta para IDs transcardinales.
- Campos meta `transcardinal_index`, `cartesian_project`, `arc_role` con `additionalProperties: false` — validados OK.
- Regla sin `pairs_with` cruzado XZ↔ZX — respetada en `engine.json` y RUNBOOK.
- Cobertura de líneas 220/220 (XZ) y 187/187 (ZX) — verificada.
- [`network_engine/tablero/engines.py`](network-engine/network_engine/tablero/engines.py) ya valida forces contra registry dinámico — no requiere cambio para XZ/ZX.
