# Demo PO — GAME-XZZX

**Facilitador:** Scrum Master (Aleph AGI ∩ rude-bot)  
**Producto:** Transmedia (Scriptorium)  
**Duración:** ~12 min  

---

## 1. Producto

**Scriptorium vende Transmedia.**

Cada iteración del juego XZZX genera dos entregables publicables:

| Pieza | Canal | Contenido |
|-------|-------|-----------|
| **Conversación** | Feed (Threads, X, Instagram) | Hilo ~90 s, voces del juego |
| **Transmedia** | Making-of / segundo carril | Engines, bloques, raw, consultas `linea-aleph` |

El feed muestra la conversación. La capa Transmedia muestra cómo se construyó.

---

## 2. Mecánica Transmedia

```
  [ feed — conversación ]

       capa Transmedia
         ├── engine-model-A (semilla)
         ├── engine-model-XZ (bloque 2)
         ├── engine-model-ZX (bloque 3)
         ├── main-engine (síntesis)
         └── linea-aleph (consulta enciclopédica)
              ▼
       pieza publicada
```

XZ (`myth_maker`) y ZX (`argument_verifier`) indexados en `network-engine`. Registry Cohen los separa por bloque.

---

## 3. Demo de hoy

Dos iteraciones simuladas (α, β), cuatro bloques cada una:

| Bloque | Actor | Output |
|--------|-------|--------|
| 1 | `engine-model-A` | Unidad semántica |
| 2 | `engine-model-XZ` | Mito |
| 3 | `engine-model-ZX` | Veredicto |
| 4 | `main-engine` | Síntesis |

- **α:** Ciudadano Ilustrado y ASI → [`../iterations/alpha/`](../iterations/alpha/)
- **β:** Demarcación y Wikipedia → [`../iterations/beta/`](../iterations/beta/)

Simulación AGI con anclas de `network-engine/engines/`. Orquestador CLI: Sprint 02.

---

## 4. Estado técnico

| Activo | Estado |
|--------|--------|
| XZ indexado (220 L, 5 escenas) | ✅ |
| ZX indexado (187 L, 5 escenas) | ✅ |
| Registry Cohen + presupuesto 2 forces | ✅ |
| Prompt-tests 04/05 | ✅ |
| Constitución [`../index.md`](../index.md) | ✅ |
| Spec [`../../../../ENGINE-XZZX/Juego-spec-plan.md`](../../../../ENGINE-XZZX/Juego-spec-plan.md) | ✅ |
| Orquestador multi-bloque | Sprint 02 |
| Publicación dual automática | Sprint 02 |

---

## 5. Valor por stakeholder

| Stakeholder | Recibe |
|-------------|--------|
| Audiencia feed | Conversación con tensión humanista |
| Audiencia transmedia | Tablero visible: engines, bloques, fuentes |
| Equipo Scriptorium | Formato repetible sobre engines indexados |
| PO | Producto Transmedia con constitución |

---

## 6. Ask Sprint 02

Ver [`../../backlog.md`](../../backlog.md) — S01-deps + S02-epics.

Estimación: 1 sprint ingeniería + 1 sprint contenido piloto.

---

## 7. Cierre

**Scriptorium vende Transmedia:** conversación publicable + capa que expone el tablero del juego.

Constitución: [`../index.md`](../index.md) · Backlog: [`../../backlog.md`](../../backlog.md)
