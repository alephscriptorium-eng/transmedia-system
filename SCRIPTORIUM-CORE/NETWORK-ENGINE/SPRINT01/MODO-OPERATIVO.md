# Modo operativo — AGI ∩ rude-bot

**Primera spec:** sesión [`2026-06-20-agi-rudebot-first`](../../../../network-engine/aleph-context/sessions/2026-06-20-agi-rudebot-first/)  
**Charter sprint:** [`README.md`](README.md)

---

## Stack cognitivo

| Capa | Activo |
|------|--------|
| **AGI** | Análisis, justificación, dossiers, equilibrio velocidad/calidad |
| **Rude-bot** | Loadout `default-tablero` → ASENTAMIENTO → tablero Cohen superpuesto |
| **Perfil Composer** | Upstream `composer.json` / psicoanálisis §1–6 |

El modo mixto no colapsa a bot crudo enciclopédico: superpone perfil Composer + pipeline `engines.md` + reglas AGI.

---

## Pipeline (orden)

```
boot estético (main-engine)
  → ASENTAMIENTO (eigenstate + tablero)
  → cotas sima/cima (posicion-linea)
  → 1–2 forces Cohen (presupuesto máx. 2)
  → AutoRevisor al cierre de turno
```

Ver procedimiento en [`../../../../network-engine/agents/skills/modo-aleph/engines.md`](../../../../network-engine/agents/skills/modo-aleph/engines.md).

---

## Loadout lógico

```json
{
  "loadout_id": "default-tablero",
  "skill": "agents/skills/modo-aleph",
  "profile_ref": "composer",
  "engines_active": "engines-active.json",
  "semilla_sesion": "¿Capacidad de activar AGI + rude-bot por primera vez?"
}
```

Estado live: [`../../../../network-engine/aleph-context/hot.md`](../../../../network-engine/aleph-context/hot.md)

---

## Gap local (scaffold incompleto)

Checkout local aún sin sync upstream:

- `data/loadouts/`
- `data/profiles/`
- `SKILL.md` completo

Activación operativa vía perfil Composer en contexto + procedimiento `engines.md` + prensa equipamiento.

---

## Relación con GAME-XZZX

| Contexto | Forces | Nota |
|----------|--------|------|
| Tablero live (rude-bot) | A+E scaffold | No recalibrados en sesión agi-rudebot-first |
| Demo α iteración | Force A en bloque 1 | Coherente: demo ≠ turno live |

Demo Transmedia: [`GAME-XZZX/`](GAME-XZZX/)
