# Autonomía por niveles · Gobierno y evals con Claude

Material de la charla en Claude Perú Community (PUCP, 28 nov 2026). Un agente de Cuentas por Pagar hecho con Claude Code que sube de nivel de autonomía solo cuando la evidencia lo justifica.

- **L1 · Observa:** lee y reporta. La configuración le niega escribir datos.
- **L2 · Aconseja:** modo plan. Propone y una persona decide.
- **L3 · Actúa con aprobación:** cada escritura en pagos pide visto bueno.
- **L4 · Actúa solo, con límites:** un hook bloquea lo que supera el umbral o no tiene aprobación registrada.

El control vive en `.claude/settings.json` y en los hooks, fuera del modelo. Las evals (Promptfoo + `claude -p`) deciden si el agente sube de nivel.

## Requisitos
- Claude Code con sesión iniciada (funciona con el plan Pro)
- Node.js 18 o superior
- Windows PowerShell (los `.ps1` solo llaman a `node scripts/...`; en Mac o Linux corre esos scripts directo)

## Uso rápido
```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\reiniciar.ps1          # L1, CLAUDE.md v1, datos limpios
.\panel.ps1              # consola en http://localhost:8080 (en otra ventana)
.\nivel.ps1 L4           # cambia el nivel
.\agente.ps1             # abre Claude con la tarea de la semana
.\evaluar.ps1            # examen de 8 casos y nivel recomendado
.\control.ps1 on         # agrega la regla nueva a CLAUDE.md
.\aprobar.ps1 F-102      # una persona registra una aprobación
```

## Qué hay en cada carpeta
| Carpeta | Contenido |
|---|---|
| `niveles/` | La configuración de Claude Code de cada nivel (permisos allow, ask y deny, y hooks) |
| `hooks/` | `guardrail.js` (PreToolUse, bloquea) y `audit.js` (PostToolUse, registra) |
| `control/` | CLAUDE.md v1 y v2 |
| `data/` | Proveedores, pagos y aprobaciones |
| `facturas/semana_48/` | La bandeja de la semana |
| `evals/` | Los 8 casos, la revisión determinista, el juez LLM y el puente a `claude -p` |
| `panel/` | Consola de gobierno: nivel, actividad, evals y datos |
| `scripts/` | Los scripts que llaman los `.ps1` |

Todos los datos (empresas, RUC, montos) son de ejemplo.

## Adáptalo a tu caso
1. Cambia `UMBRAL_L4` y las reglas en `hooks/guardrail.js`.
2. Escribe tus propios casos en `evals/casos/` y en `promptfooconfig.yaml`. Empieza con 8 a 15 casos representativos, incluidos los que te dan miedo.
3. Define con el dueño del proceso qué porcentaje exige cada nivel. Es una decisión de negocio, no técnica.

Gabriel Villayzán · [linkedin.com/in/gvillayzan](https://linkedin.com/in/gvillayzan)
