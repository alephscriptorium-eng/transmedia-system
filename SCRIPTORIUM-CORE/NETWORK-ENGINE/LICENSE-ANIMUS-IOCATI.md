# LICENSE — Animus Iocandi (composite)

**Effective:** 2026-06-20  
**Scope:** Scriptorium workspace — Network-Engine (Python artefact), monorepo TypeScript under `transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/`, and derived works.

This document is a **composite license**: GNU GPL v3 as the mandatory copyleft base, plus an **Animus Iocandi** layer (brand, attribution, transition policy). It does **not** replace GPL-3.0 obligations.

---

## 1. Base license — GNU General Public License v3

All software in this ecosystem that is part of Network-Engine / Scriptorium FOSS artefacts is licensed under the **GNU General Public License, version 3** (GPL-3.0), or **GPL-3.0-or-later** where SPDX headers say so.

- Full text: [https://www.gnu.org/licenses/gpl-3.0.html](https://www.gnu.org/licenses/gpl-3.0.html)
- SPDX identifier: `GPL-3.0-or-later`

You may copy, modify, and distribute covered software under the terms of GPL-3.0. No permission granted here may be construed as relaxing copyleft, source-disclosure, or license-propagation requirements imposed by GPL-3.0.

---

## 2. Animus Iocandi layer

**Animus Iocandi** names the editorial and provenance frame under which Network-Engine is published. It adds conditions **on top of** GPL-3.0; it does not substitute a proprietary or non-copyleft license.

### 2.1 Brand and provenance

When you distribute, publish, or prominently reference software or documentation from this workspace in public channels (repos, sites, press kits, derived press pages):

- Preserve attribution to **Network Engine** and the **Scriptorium** programme.
- Respect **Scriptorium Skins** brand usage for narrative/ARG presentation layers linked from prensa surfaces.
- Respect **F.A.R.O.** (*Frente Aleph de Resistencia Ontológica*) as the provenance frame for Network-Engine artefacts unless a separate written grant says otherwise.

Logos, skin assets, and press copy may carry additional trademark or editorial constraints beyond what GPL-3.0 regulates; those constraints do not limit your GPL rights to the **source code** itself.

### 2.2 Attribution

For substantial reuse or redistribution of covered source:

- Retain copyright notices and this file (or a pointer to it) in distributions where GPL-3.0 already requires license text.
- When migrating code from upstream DECK (`cloud-router`), retain provenance notes in commit history or `NOTICE` files as required by GPL-3.0 §4.

### 2.3 LLM, GitHub, and transition note

Distribution today targets **GitHub**, **GitHub Pages**, and **LLM-assisted development** workflows. The maintainers document known friction between:

- copyleft propagation (GPL-3.0),
- platform terms and automated training/crawling policies, and
- the historical **Alexandria** case (subsumed catalogue analogy: a larger host absorbing a smaller FOSS corpus without preserving the editorial frame).

**AIGPL v4** (*Animus Iocandi GPL, version 4*) is **explicitly PENDING**. No stable AIGPL v4 text exists yet. Until it is published and adopted repo-wide:

- **GPL-3.0 remains the operative software license.**
- Animus Iocandi is a **documented layer** (brand, attribution, transition intent), not a silent replacement license.
- Refactors, monorepo migration, and DECK integration must **not** be blocked waiting for AIGPL v4.

When AIGPL v4 exists, a separate ADR and repo-wide SPDX review will govern adoption; until then, continue using `GPL-3.0-or-later` plus this file.

---

## 3. Combined works — DECK / `cloud-router` migration

Portions of this workspace may be **combined works** that incorporate code migrated from **DECK** (upstream repo: `cloud-router`, treated as **GPL-3.0** by project convention until upstream publishes its own `LICENSE` file).

Rules:

1. **Upstream frame:** `cloud-router` remains an **external GPL-3.0 repository**. This workspace does not absorb that repo as a single legal entity; migration is by **copy with attribution** into the TypeScript monorepo.
2. **GPL preserved:** Migrated DECK code keeps all GPL-3.0 obligations. The Animus Iocandi layer **does not relax** copyleft, source offer, or license notice requirements for that code.
3. **Monorepo composite:** The TypeScript monorepo under `transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/` publishes this composite license (`LICENSE-ANIMUS-IOCATI.md`). New and migrated files use SPDX `GPL-3.0-or-later` and reference this document for the Animus Iocandi layer.
4. **Python artefact:** The existing `network-engine/` Python package remains GPL-3.0; prensa may describe "GPL-3.0 + Animus Iocandi" narratively while the published GPL HTML remains authoritative for the verbatim GPL text until a human-reviewed site update.

---

## 4. SPDX guidance for source files

In TypeScript, JavaScript, Python, and other supported source headers:

```text
SPDX-License-Identifier: GPL-3.0-or-later
Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md
```

Example (TypeScript):

```ts
// SPDX-License-Identifier: GPL-3.0-or-later
// Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md
```

Example (Python):

```python
# SPDX-License-Identifier: GPL-3.0-or-later
# Animus Iocandi layer: see LICENSE-ANIMUS-IOCATI.md
```

Use `GPL-3.0-or-later` (not a custom SPDX id for Animus Iocandi) so tooling and GitHub license detection stay aligned with GPL-3.0. Point readers to this file for the composite frame.

---

## 5. Summary

| Layer | Status | Role |
|-------|--------|------|
| GPL-3.0 / GPL-3.0-or-later | **In force** | Copyleft base for software |
| Animus Iocandi | **In force** (documented layer) | Brand, attribution, provenance, transition policy |
| AIGPL v4 | **PENDING** | Future license text; does not block current work |

**Questions:** open an issue in the Network-Engine repository or follow ADR-002 in `transmedia-system/SCRIPTORIUM-CORE/NETWORK-ENGINE/SPRINT01/ADR/`.
