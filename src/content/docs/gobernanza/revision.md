---
title: Revisión en dos pasos
description: En nivel crítico y en riesgo 2, uno o varios revisores proponen hallazgos y el verificador_hallazgos solo confirma lo que reproduce con evidencia.
---

En nivel crítico y en [riesgo 2](/DocsTemplateSSDUncleBob/gobernanza/riesgo/), la revisión de la v0.8 va en **dos pasos**. Así no se convierte en una lista infinita de opiniones.

Fuentes: [`docs/tooling.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/docs/tooling.md) y el bloque gestionado de `AGENTS.md` ([`.harness/agents-block.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.harness/agents-block.md)).

## 1 · Proponer hallazgos

`reviewer_frontier` revisa el diff y propone hallazgos. Pueden ser varios revisores en paralelo, mejor de **familias de modelo distintas** (por ejemplo, el de Claude Code y el de Codex), para no repetir el mismo sesgo.

## 2 · Intentar tumbarlos

El agente **`verificador_hallazgos`** (nivel frontier, solo lectura) parte de que **cada hallazgo es falso**:

1. Recibe los hallazgos y el diff, y lee `AGENTS.md` y el índice de decisiones del proyecto si existe.
2. **Deduplica** los que describen el mismo defecto.
3. Busca primero la evidencia que lo **desmiente**: un test que ya lo cubre, una guarda en otra capa, una decisión registrada, una ruta que no se alcanza.
4. **Lo reproduce** cuando puede: un comando, un test o una entrada concretos, con su salida observada.
5. Lo que sobrevive con evidencia se arregla; lo que no, se descarta. El verificador no edita código.

Como mucho **tres rondas** por cambio. Un hallazgo descartado no vuelve sin evidencia nueva.

El agente existe para las cuatro herramientas que soporta la plantilla: [Claude Code](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.claude/agents/verificador_hallazgos.md), Codex (`.codex/agents/`), GitHub Copilot (`.github/agents/`) y OpenCode (`.opencode/agents/`).
