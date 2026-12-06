---
title: Guarda de shell y gitmoji
description: Desde la v0.8.4, un hook barato en Claude Code y Codex frena las órdenes que destruyen trabajo, los ficheros con nombre de credencial y los commits o títulos de PR sin gitmoji; la CI lo vuelve a comprobar para todos los asistentes.
---

La v0.8.4 añade **un** hook a la plantilla: [`.harness/guarda.mjs`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.4/.harness/guarda.mjs). Va en `PreToolUse` sobre `Bash`, en Claude Code (`.claude/settings.json`) y en Codex (`.codex/hooks.json`), con 10 s de tope.
- No corre tests ni compila, y no usa la red.
- Solo lanza `git` ante un `commit` o un `push`.

Viene de las guardas de [rsc-harness](https://github.com/ericrisco/rsc-harness) v4.2.3 (licencia MIT), adaptadas a nuestro flujo de ramas, PR y squash.

Fuentes: [`docs/tooling.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.4/docs/tooling.md), [`docs/riesgo.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.4/docs/riesgo.md) y el [ADR 0004](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.4/docs/decisiones/0004-guarda-de-shell-y-rsc-4-2-3.md) de la plantilla.

## Qué decide

| Caso | Claude Code | Codex |
| --- | --- | --- |
| `git commit -m` o `gh pr create\|edit --title` sin gitmoji | Deniega y propone el mensaje con el gitmoji de su tipo (`fix` → 🐛, `docs` → 📝; si no, ✨) | Igual |
| Destruye trabajo o historia: `reset --hard`, `clean -f`, `checkout -- .`, `restore .`, `--no-verify`, `branch -D`, `dd` o `mkfs` sobre un disco, `rm -rf` de `/`, `~`, `$HOME` o `.git` | Pide confirmación | Deniega con la explicación |
| Push forzado a la rama por defecto, `main`, `master`, una etiqueta, `--all`, `--mirror`, `--tags` o con HEAD separado | Pide confirmación | Deniega |
| Commit o push sin publicar que lleva un fichero con nombre de credencial (`.env`, `.env.*`, `*.pem`, `*.key`, `secrets/`) | Pide confirmación | Deniega |

Lo demás pasa:
- un push forzado a una rama de PR tras un rebase, que es el flujo normal;
- `rm -rf node_modules`, SQL o `curl | bash`;
- una orden que solo se menciona (`echo "git reset --hard"`).

Los ejemplos (`.env.example`, `.sample`, `.template` y `.simulado`) no cuentan como credenciales. La guarda desenvuelve `bash -c`, `sh -c`, `eval`, `env`, `sudo`, `$(…)` y los heredocs. Si la entrada es ilegible o el script falla, **falla abierta**: la sesión sigue y la CI comprueba lo mismo después.

## Gitmoji

Commits convencionales con [gitmoji](https://gitmoji.dev), delante o tras el tipo:

```text
✨ feat(api): paginación
feat(api): ✨ paginación
🐛 fix(o3): el puerto admite 1-65535
```

**El título del PR también lo lleva:** es el asunto del commit del squash.

## Lo que no puede preguntar

- **Codex no admite `ask`** en `PreToolUse`: si un hook lo devuelve, falla y la orden se ejecuta. Por eso la guarda le devuelve `deny` con la explicación.
- **Codex solo carga los hooks del proyecto si confías en el repo:** la primera vez, apruébalos con `/hooks`.
- **En Claude Code con `-p`** (relevos, Jobs del Nodo) no hay nadie que conteste, así que un `ask` es una denegación. El bloque de `AGENTS.md` pide no buscar otro camino para lo mismo y anotarlo en la cola de decisiones.
- **Copilot y OpenCode no ejecutan estos hooks:** para ellos rige la comprobación de la CI.

## La misma comprobación en la CI

El workflow [«Riesgo del PR»](/DocsTemplateSSDUncleBob/gobernanza/riesgo/) añade el paso «Título con gitmoji y sin ficheros de credenciales» (`node .harness/guarda.mjs entrada`):
- Corre desde la rama base y solo lee por la API.
- Falla si el título no lleva gitmoji (los PR de bots no se comprueban) o si el PR añade o cambia un fichero con nombre de credencial. Solo da el nombre, nunca el contenido.
- Se vuelve a evaluar al editar el título.

## Probarlo sin un asistente

```bash
echo '{"tool_name":"Bash","tool_input":{"command":"git reset --hard"}}' | node .harness/guarda.mjs claude
node .harness/guarda.mjs ci --base origin/main --head HEAD
```

En la línea KMP ([KmpHarnessTemplate](https://github.com/Cenit-Digital/KmpHarnessTemplate) 0.3.0), la guarda es el mismo fichero y convive con el hook de dispositivos de sdd-flow.
