---
title: Versión, actualización y doctor
description: Cada derivado declara su versión de la plantilla, se actualiza con un plan de solo lectura y un id, se diagnostica con doctor y avisa de su deriva una vez por semana.
---

Hasta la v0.7, la versión de la plantilla de un repo derivado se deducía de sus commits. Desde la v0.8 cada derivado **la declara**, se actualiza **en dos pasos** y tiene un **diagnóstico** propio.

Fuentes: [`scripts/harness-upgrade.mjs`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/scripts/harness-upgrade.mjs), [`.harness/doctor.mjs`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.harness/doctor.mjs), [`.github/workflows/harness-drift.yml`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.github/workflows/harness-drift.yml) y el [README](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/README.md) de la plantilla.

## La versión: `.harness/plantilla.json`

```json
{
  "version": "v0.8.2",
  "perfil": "completo"
}
```

Lo escribe `harness-upgrade.mjs --apply`. La versión se compara con la de la plantilla; el **perfil** es del proyecto.

## Perfiles

- **`completo`** (o sin perfil): se propaga todo.
- **`minimo`**: para repos sin código de aplicación (meta, infraestructura). Solo se propagan las piezas del perfil en `harness.manifest.json`: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, el manifiesto, `harness-upgrade.mjs`, `bin/harness`, el motor, `doctor`, `riesgo`, `ci-report`, los workflows de riesgo y deriva, los agentes revisor y verificador de Claude Code y `docs/riesgo.md`. Desde la v0.8.4, también la guarda de shell (`.harness/guarda.mjs` y sus dos módulos, `.codex/hooks.json`), los directorios de agentes de Codex, Copilot y OpenCode y `.github/copilot-instructions.md`.
- El perfil solo puede listar entradas exactas del manifiesto (`template`, `optional` o `mixedBlock`): cada derivado actualiza con su propia copia de `harness-upgrade.mjs`, y las de v0.8.0–v0.8.3 abortan ante cualquier otra entrada.

## Actualizar en dos pasos

```bash
node scripts/harness-upgrade.mjs --check        # solo lectura: lista la deriva
node scripts/harness-upgrade.mjs --plan         # solo lectura: qué escribiría --apply, con un id de plan
node scripts/harness-upgrade.mjs --apply --plan-id <id>
```

- El **id del plan** es un hash de la plantilla, del perfil y de cada cambio.
- `--apply --plan-id` aplica **exactamente** ese plan sin volver a preguntar, y se niega (salida 2) si algo cambió desde entonces: la plantilla, el perfil o el propio proyecto.
- Sin `--ref` se usa el último tag `vX.Y.Z` de la plantilla.
- Nunca se toca lo que el manifiesto marca como del proyecto. Los JSON mixtos (`harness.config.json`, `.claude/settings.json`) solo se reemplazan si se nombran con `--replace-json <ruta>`.
- El propio `harness.manifest.json` no se pisa a ciegas: conserva las entradas `project` y `excluded` del derivado y quita las de la plantilla que allí no existen. En la primera adopción (sin manifiesto) lo escribe ya adaptado, así que basta una pasada (v0.8.4).

## Diagnóstico: `doctor`

```bash
bin/harness doctor            # o: node .harness/doctor.mjs
bin/harness doctor --remote   # además, compara con la plantilla publicada
bin/harness doctor --json     # una línea JSON para un agregador
```

Sin red y sin LLM, revisa la versión y el perfil, las piezas de la plantilla que faltan, el bloque gestionado de `AGENTS.md`, el clasificador de riesgo y los comandos del stack. Desde la v0.8.4 avisa si `AGENTS.md` pasa de 32 KiB: Codex deja de leer instrucciones ahí (`project_doc_max_bytes` por defecto). Sale con 0 si el repo está sano (puede haber avisos), 1 si hay algún fallo y 2 ante un error de uso.

## Deriva visible, sin propagación automática

El workflow **«Deriva del arnés»** (`harness-drift.yml`) corre los lunes:

- Ejecuta `harness-upgrade.mjs --check`, que es solo lectura.
- Mantiene **una** incidencia abierta mientras haya deriva y la cierra cuando el repo se pone al día.
- **Nunca actualiza nada por su cuenta.** La actualización sigue siendo un PR revisado, como fijó el ADR 0001. Y como `AGENTS.md` y `.harness/` son [riesgo 2](/DocsTemplateSSDUncleBob/gobernanza/riesgo/), ese PR necesita la aprobación de una persona.
