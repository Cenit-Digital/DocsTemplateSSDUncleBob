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
| Destruye trabajo o historia: `reset --hard`, `clean -f` (no con `-n`), `checkout -- .`, `restore .` (no con `--staged` solo), `--no-verify` o `commit -n`, `branch -D`, `dd of=/dev/…`, `mkfs`, `rm -rf` de `/`, `~`, `$HOME`, el proyecto o su `.git` (también `/*`, `~/*` o tras un `cd`) | Pide confirmación | Deniega con la explicación |
| Push forzado o borrado (`--delete`, `:rama`) de la rama por defecto, `main`, `master` o una etiqueta (sin refspec, también la rama remota que diga `push.default`, y con `matching`, todas las protegidas); `--mirror`; forzado con `--all`/`--tags` o con HEAD separado. Con `--dry-run` no cuenta | Pide confirmación | Deniega |
| Commit (también tras un `git add` en la misma orden, con sus opciones: `-f` añade ignorados; `-p`, `-i` y `-e` cuentan todas sus rutas y la guarda no toca el índice) o push que publica un fichero con nombre de credencial (`.env`, `.env.*`, `*.pem`, `*.key`, `secrets/`); el push mira lo que sube cada refspec, o HEAD | Pide confirmación | Deniega |

Lo demás pasa:
- un push forzado a una rama de PR tras un rebase, que es el flujo normal;
- `rm -rf node_modules`, SQL o `curl | bash`;
- una orden que solo se menciona (`echo "git reset --hard"`, `grep mkfs docs/`, o un mensaje de commit que hable de `reset --hard`).

Los ejemplos (`.env.example`, `.sample`, `.template` y `.simulado`) no cuentan como credenciales. La guarda mira las palabras de cada orden que se ejecuta, no el texto. Desenvuelve:
- `bash -c`, `eval`, `$(…)` y las comillas invertidas;
- `( … )`, `{ …; }`, `if` y `for`;
- los envoltorios: `sudo -u x`, `env`, `nice`, `ionice`, `timeout`, `stdbuf`, `nohup` y `xargs`;
- las líneas partidas con `\`;
- el heredoc que se le da a una shell (`bash <<EOF`). El de `cat > f <<EOF` es texto, salvo sus `$(…)` si el delimitador va sin comillas.

Sigue los `cd` y `git -C` para saber en qué repo corre cada orden; un `cd` dentro de `( … )` no sale de ella. No es un intérprete de shell: funciones, alias y variables no se resuelven.

Si la entrada es ilegible, el script falla, la orden no corre en un repo o git no responde, **falla abierta**: la sesión sigue y la CI comprueba lo mismo después. Un `git add` de una credencial sin commit no pregunta, porque todavía no entrega nada.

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
- **Codex solo carga los hooks del proyecto con dos confianzas:** la del proyecto, que Codex pregunta la primera vez, y la de cada hook, que se aprueba con `/hooks` y se guarda contra su hash. Si el hook cambia, hay que aprobarlo otra vez. Probado en vivo con Codex 0.174: la guarda bloquea `git reset --hard` y el árbol queda intacto.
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
