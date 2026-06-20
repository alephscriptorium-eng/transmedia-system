# Modo Monkey — mapa de mesa (extracto)

**Archivado desde:** `A_BETTER_IDEA.md` (2026-06-20)  
**Charter sprint:** [`../README.md`](../README.md)

Checklist mental antes de ASI — qué repo responde a qué pregunta.

---

## Mapa repos (init.sh)

| Repo | Rol en mesa | Relación XZ/ZX |
|------|-------------|----------------|
| **network-engine** | CLI, tablero, engines, prensa, aleph-context | Donde viven XZ y ZX hoy |
| **scriptorium-network-games** | SOLVE_ET_COAGULA, agentchain, linea-aleph | Modelo multi-bloque a copiar |
| **transmedia-system** | ALEPH.instructions, capas LAYER_0–4 | Constitución — rediseño aquí |
| **cloud-router** | Edge | Después |
| **medidor-lawfare** | Instrumento lateral | Después |

---

## Orden monkey (Engine-spec-plan)

```
1. as_posix() en segment scripts     → manifests sin backslash Windows
2. Conteo 9 engines (no 10)          → CHANGELOG, INDICE, RUNBOOK
3. nengine catalog sync + build      → prensa como única fuente de verdad
4. Commits granulares (~7-8)         → trazabilidad XZ/ZX
5. pytest 20/20                      → verde antes de soñar
```

---

## Quién hace qué

| Modo | Rol |
|------|-----|
| **MONKEY** | Cerrar oleada XZ/ZX en network-engine. Mapa repos. |
| **AGI** | Primera sesión encadenada XZ→ZX con aleph-context real. |
| **ASI** | Constitución GAMES/MYTH_DEBUNK, submodules, cache compartido. |

---

## Árbol mental

```
SCRIPTORIUM_V0
├── network-engine/          ← MÚSCULO: cerrar XZ/ZX (monkey NOW)
├── transmedia-system/
│   └── ENGINE-XZZX/         ← NORTE: spec honesto
├── scriptorium-network-games/   ← MODELO: blockchain multi-bloque
├── cloud-router/            ← DESPUÉS
└── medidor-lawfare/         ← DESPUÉS
```

**Hoy:** un commit limpio en network-engine vale más que un diagrama del orquestador.
