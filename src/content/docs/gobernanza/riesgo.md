---
title: Riesgo del PR
description: Un nivel de riesgo 0, 1 o 2 por PR, calculado por rutas y sin LLM, que decide cuánta revisión humana hace falta antes de fusionar.
---

Desde la v0.8, cada PR lleva un **nivel de riesgo mecánico**. Lo calcula [`.harness/riesgo.mjs`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.harness/riesgo.mjs) a partir de las rutas que toca el cambio, **sin LLM**. Un modelo que clasifica su propio trabajo es un punto único de fallo; una regla escrita se puede leer, probar y discutir.

Fuente: [`docs/riesgo.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/docs/riesgo.md) de la plantilla.

## Los tres niveles

| Nivel | Qué cubre |
| --- | --- |
| `riesgo:0` | Solo documentación: Markdown y texto, imágenes de `docs/`, plantilla de PR, licencia. |
| `riesgo:1` | El resto: código y configuración corrientes, dependencias. |
| `riesgo:2` | CI, workflows y `CODEOWNERS`; el arnés y las instrucciones de los agentes (`AGENTS.md` y `CLAUDE.md` en cualquier carpeta, `.claude/`, `.codex/`…); migraciones y esquemas de datos; autenticación, sesiones y permisos; pagos y facturación; secretos y credenciales; infraestructura y despliegue (Kubernetes, Ansible, Terraform, Dockerfile, compose). |

Reglas que conviene tener claras:

- El nivel del PR es el **máximo** de sus ficheros. Un solo workflow tocado convierte en riesgo 2 un PR de documentación.
- Un fichero que encaja en una regla de nivel 2 es 2 aunque sea Markdown (`AGENTS.md`).
- Un renombrado cuenta por sus dos nombres: sacar un workflow de `.github/workflows/` no lo saca del nivel 2.
- Las rutas se comparan sin distinguir mayúsculas.
- El riesgo **no sustituye** al nivel de la tarea (trivial, pequeño, estándar, crítico): uno es mecánico y el otro es juicio. Manda el más exigente de los dos.

## Cómo se aplica

El workflow **«Riesgo del PR»** ([`.github/workflows/riesgo.yml`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.github/workflows/riesgo.yml)) corre en cada PR con `pull_request_target`:

- Usa el clasificador y la configuración **de la rama base**. Un PR no puede rebajarse el nivel editando sus propias reglas.
- No ejecuta código del PR: lee la lista de ficheros por la API.
- Deja una sola etiqueta `riesgo:N`. Si el clasificador falla, el job falla; nunca queda en verde con una etiqueta vieja.

Desde la v0.8.4, el mismo workflow comprueba también la **entrada del PR**: título con gitmoji y ningún fichero con nombre de credencial añadido o cambiado ([guarda de shell y gitmoji](/DocsTemplateSSDUncleBob/gobernanza/guarda/)).

Qué hace cada nivel al fusionar no lo decide el repo, sino quien fusiona. En Cenit Digital, el fusionador automático calcula el nivel él mismo con este clasificador y **retiene todo riesgo 2**. Lo fusiona un socio desde Hermes, con un botón ligado al commit concreto. Un agente nunca se aprueba un riesgo 2 a sí mismo.

## Probarlo en local

```bash
node .harness/riesgo.mjs --base main              # lo que cambia tu rama frente a main
node .harness/riesgo.mjs --files src/a.ts kubernetes/x.yaml
git diff --name-only main... | node .harness/riesgo.mjs --stdin --json
```

## Reglas propias del proyecto

`harness.config.json` puede **añadir** reglas con globs (`**`, `*`, `?` y `{a,b}`):

```json
{
  "riesgo": {
    "alto": ["src/nucleo/**", "src/**/precios*.ts"],
    "bajo": ["ejemplos/**"]
  }
}
```

- `alto` sube a riesgo 2 lo que el proyecto sabe que es delicado.
- `bajo` marca como documentación lo que no lo parece, pero **nunca rebaja** lo que la plantilla considera riesgo 2.
- Los nombres con «auth», «sesion», «pago»… se detectan como palabra separada por `.`, `_`, `-` o `/`. Un `useAuth.ts` en camelCase no se detecta: añádelo a `riesgo.alto`.

Siguiente: [la revisión en dos pasos](/DocsTemplateSSDUncleBob/gobernanza/revision/), que se exige en nivel crítico y en riesgo 2.
