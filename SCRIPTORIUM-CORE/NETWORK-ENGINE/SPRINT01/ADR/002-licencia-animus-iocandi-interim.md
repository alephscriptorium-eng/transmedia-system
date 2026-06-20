# ADR-002 — Licencia Animus Iocandi (interim)

**Estado:** aceptado  
**Fecha:** 2026-06-20  
**Contexto:** [cloud-router-integration-plan.md](../../DOSSIERS/cloud-router-integration-plan.md) · incertidumbre U5 · programa MT-L  
**Licencia:** [`../../LICENSE-ANIMUS-IOCATI.md`](../../LICENSE-ANIMUS-IOCATI.md) (copia canónica en raíz del workspace)

---

## Problema

El ecosistema Scriptorium muestra **Animus Iocandi** en superficies de prensa, pero el texto legal publicado del artefacto Python sigue siendo **GPL-3.0** (`network-engine/public/foss/LICENSE.html`). **AIGPL v4** no existe aún como texto estable.

La integración DECK (`cloud-router`, GPL-3.0 por convención) plantea U5: ¿absorber el repo, mantenerlo externo, o fork interno? Sin decisión, el dossier bloqueaba ejecución técnica con un pie de página pendiente de licencia.

---

## Opciones consideradas

| Opción | Descripción | Pros | Contras |
|--------|-------------|------|---------|
| A | Absorber `cloud-router` como submódulo o monolito legal único | Un solo repo visible | Mezcla historiales GPL; prematuro antes de paridad funcional |
| B | **Repo DECK externo + migración por copia con atribución** | Dual frame claro; no toca upstream hasta paridad | Dos repos que mantener temporalmente |
| C | Fork interno sin documentar marco compuesto | Rápido en disco | Confunde LLMs, GitHub license detection y obligaciones copyleft |
| D | Esperar AIGPL v4 antes de migrar | Coherencia legal futura | Bloquea refactor TS indefinidamente |

---

## Decisión

**Opción B** con licencia compuesta documentada:

1. **`cloud-router` permanece repositorio independiente** (GPL-3.0). No se modifica hasta que el monorepo TS alcance paridad (`apps/catalog/deck`).
2. **Código migrado al monorepo** bajo `transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/` lleva SPDX `GPL-3.0-or-later` y referencia a `LICENSE-ANIMUS-IOCATI.md`.
3. **Licencia compuesta publicada:** GPL-3.0 base obligatoria + capa **Animus Iocandi** (marca, atribución, F.A.R.O., política de transición). La capa no relaja copyleft.
4. **AIGPL v4 explícitamente PENDING** — no bloquea MT-S ni fases DECK. Cuando exista texto estable, un ADR posterior gobernará adopución y revisión SPDX repo-wide.
5. **Artefacto Python** (`network-engine/`) sigue GPL-3.0; narrativa en `llms.md` puede decir "GPL-3.0 + Animus Iocandi (AIGPL v4 pendiente)" sin reemplazar aún el HTML legal hasta revisión humana.

---

## Consecuencias

- U5 **cerrada** en el dossier cloud-router; se elimina el bloqueo del pie de licencia.
- Nuevos paquetes `@network-engine/*` en el monorepo TS usan headers SPDX según §4 de `LICENSE-ANIMUS-IOCATI.md`.
- Migraciones desde DECK requieren atribución en historial o `NOTICE` conforme GPL-3.0 §4.
- Prensa/FOSS HTML no se actualiza en este ADR; cambio de pie legal queda para revisión editorial explícita.
- El caso **Alexandria** (catálogo subsumido sin marco editorial) queda documentado como motivación de la capa Animus Iocandi, no como licencia vigente.

---

## Referencias

- [`LICENSE-ANIMUS-IOCATI.md`](../../LICENSE-ANIMUS-IOCATI.md)
- [`cloud-router-integration-plan.md`](../../DOSSIERS/cloud-router-integration-plan.md) §8 U5
- Plan orquestación: DECK multitask MT-L (workspace root `.cursor/plans/`)
