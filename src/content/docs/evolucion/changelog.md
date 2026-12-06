---
title: Registro de evolución
description: Bitácora de las mejoras del método y la documentación a lo largo del tiempo.
---

Esta es la bitácora del proyecto. Es un registro **append-only**: solo se añaden entradas, nunca se borran ni se reescriben. Aquí el bot y las personas dejan constancia de cada mejora del método o de la documentación, con su fecha.

La idea es sencilla. La documentación es viva. Cada vez que algo cambia, queda registrado. Así cualquiera puede reconstruir cómo llegamos hasta aquí.

## Formato de las entradas

Cada entrada sigue el mismo patrón. Corta y clara:

**`fecha` — resumen del cambio — [enlace al PR]**

- **fecha**: en formato `AAAA-MM-DD`.
- **resumen**: una o dos frases que expliquen qué se mejoró y por qué.
- **enlace al PR**: la Pull Request que introdujo el cambio.

Las entradas se ordenan de más reciente a más antigua. La más nueva arriba.

## Entradas

### 2026-12-06 — Documenta la v0.8.4: guarda de shell, gitmoji y recuperación excepcional

- Página nueva, [Guarda de shell y gitmoji](/DocsTemplateSSDUncleBob/gobernanza/guarda/): el hook `.harness/guarda.mjs` de Claude Code y Codex, qué deniega y qué pregunta, los límites de Codex y de `-p`, y la comprobación del título y de las credenciales en «Riesgo del PR».
- [Riesgo del PR](/DocsTemplateSSDUncleBob/gobernanza/riesgo/) enlaza esa comprobación.
- [Revisión en dos pasos](/DocsTemplateSSDUncleBob/gobernanza/revision/) gana la sección «Recuperación excepcional».
- La primera adopción del arnés en un repo sin `harness.manifest.json` se hace en una sola pasada de `harness-upgrade --apply`.

Motivo: la plantilla v0.8.4 absorbe lo nuevo de rsc-harness v4.2.3 (plan `633be679a73f`, ADR 0004 de la plantilla). Las páginas citan los ficheros en el tag v0.8.4.

Fuente: Cenit-Digital/TemplateSSDUncleBob, tag [v0.8.4](https://github.com/Cenit-Digital/TemplateSSDUncleBob/tree/v0.8.4).

### 2026-12-03 — Documenta la gobernanza de la plantilla v0.8

Nueva sección «Gobernanza (v0.8)» con cuatro páginas:

- [Riesgo del PR](/DocsTemplateSSDUncleBob/gobernanza/riesgo/): niveles 0/1/2 calculados por rutas y sin LLM con `.harness/riesgo.mjs`, y el workflow «Riesgo del PR».
- [Revisión en dos pasos](/DocsTemplateSSDUncleBob/gobernanza/revision/): revisores de familias distintas y el agente `verificador_hallazgos`, con tres rondas como mucho.
- [Alcance, decisiones y evidencia](/DocsTemplateSSDUncleBob/gobernanza/alcance/): fuera de alcance, cola de decisiones, verificación dentro de cada tarea y evidencia observada.
- [Versión, actualización y doctor](/DocsTemplateSSDUncleBob/gobernanza/version/): `.harness/plantilla.json`, perfiles, `harness-upgrade.mjs --plan` y `--apply --plan-id`, `doctor` y el workflow «Deriva del arnés».

«La puerta humana» enlaza ahora la aprobación de los PR de riesgo 2.

Motivo: la plantilla publicó la v0.8.0 el 2026-12-02 ([ADR 0003](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/docs/decisiones/0003-absorcion-rsc-harness.md)) y la v0.8.2 ese mismo día, y nada de ello estaba en este sitio. Las páginas citan los ficheros de la plantilla en el tag v0.8.2.

Fuente: Cenit-Digital/TemplateSSDUncleBob, tag [v0.8.2](https://github.com/Cenit-Digital/TemplateSSDUncleBob/tree/v0.8.2).

### 2026-10-16 — Documenta el guardián contra el objetivo solo-espacios de `mutate <target>` por CLI

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla, gemela de la ya documentada aquí el
2026-08-28 (PR #32): esa corrección hizo que un comando `commands.mutate`
solo-espacios se trate como vacío, pero dejó sin tocar una segunda vía hacia
el mutador —el objetivo explícito de `bin/harness mutate <target>`—, que
`resolveMutationTargets` devolvía sin el mismo guardián de ruta-no-vacía que
ya aplicaba a `mutation.targets` (PR #14). Un objetivo solo-espacios
(`"   "`) por línea de comandos es truthy y colaba un `{{target}}` en blanco
hasta el mutador: con uno que sale `0` sin módulo que medir, `bin/harness
mutate "   "` certificaba "Prueba de mutación superada" sin morder nada —el
mismo falso verde que #32 cerró, reabierto por una rama que no pasa ni por
`commands` ni por `mutation.targets`. Ahora esa rama también falla legible;
`verify`, que nunca pasa objetivo explícito, no se ve afectado.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla hoy mismo (PR #37), después
de la última sincronización registrada aquí (PR #36, 2026-09-18); config.md
es donde ya se documentan los guardianes previos de esta misma familia, así
que sin esta entrada la doc describía un motor menos estricto del que
realmente hay. (La plantilla fusionó también hoy el PR #38, que pausa el
cron diario de *su propio* bot de evolución interno del motor —
`autonomous-evolve.yml`, distinto del bot de esta documentación— y lo deja en
modo manual; no afecta a ninguna afirmación de este sitio, que no documenta
ese workflow interno de la plantilla.)

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #37 «`mutate <target>` solo-espacios no da falso verde por la rama explícita (gemelo de #14/#32 en la CLI)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/37).

### 2026-10-13 — Añade los 5 niveles de verificación de `docs/verification.md`, ausentes en `checkpoints.md`

La plantilla tiene, desde su `docs/verification.md`, un desglose explícito de
qué significa "la verificación es real" en cinco niveles: tests unitarios,
test de integración de la interfaz, smoke test manual, trazabilidad de
escenarios y prueba de mutación — más cuatro anti-patrones nombrados ("debería
funcionar" sin test, test que solo comprueba ausencia de excepción, mock del
sistema de ficheros, `done` sin `bin/harness init`). `referencia/checkpoints.md`
ya cubría la mayoría de estas ideas sueltas en C4, C6 y C7, pero nunca como el
marco de cinco niveles que la propia plantilla nombra, y le faltaban dos
niveles enteros: el test de integración de la interfaz (nivel 2) y el smoke
test manual (nivel 3), ninguno mencionado en el sitio hasta ahora. Se añade la
sección "Los 5 niveles de verificación" bajo C4, enlazando a TDD (nivel 4) y
Mutación (nivel 5), que ya tenían su propia página.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla): la documentación no debe contradecir ni quedarse corta frente a lo
que la plantilla ya documenta en su propio `docs/`. No había ningún PR nuevo
fusionado en `Cenit-Digital/TemplateSSDUncleBob` que sincronizar: el único PR
abierto, #37, sigue sin fusionar; no hay PRs nuevos fusionados desde el #36
(ya documentado aquí el 2026-09-15). El hueco no venía de un cambio reciente
del motor, sino de contenido de `docs/` que nunca se había mirado aparte de
`docs/gherkin.md`, `docs/tooling.md` y los agentes (ya reflejados en
`agentes/agentes.mdx` y `metodo/gherkin.md`).

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[`docs/verification.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/main/docs/verification.md).

### 2026-10-09 — Añade Go/gremlins a los mutadores de producción, ausente en `metodo/mutacion.md`

En `metodo/mutacion.md`, la sección "Mutadores de producción en otros stacks"
cubría Python (mutmut), Java (PIT) y Rust (cargo-mutants), pero no Go, aunque
`ejemplos/go.md` y la tabla de `configuracion/adaptadores.md` ya recomiendan
[gremlins](https://github.com/go-gremlins/gremlins) como mutador de
producción para ese stack desde el 2026-09-15 (PR #8 de la plantilla). La
página central del método —la que un lector de `metodo/` consulta primero
para elegir mutador— se había quedado desalineada con esas dos páginas más
específicas. Se añade Go a la lista, con su comando (`gremlins unleash`,
binario precompilado desde sus *releases*), su encaje (módulos pequeños o
medianos; en módulos muy grandes una ejecución puede tardar horas) y su
inspiración declarada en PIT, y se enlaza el mutador casero `tools/mutate.go`
del ejemplo Go junto a sus hermanos Python/Node que ya estaban enlazados.

Motivo: paso 3 del protocolo de `.github/AUTONOMOUS.md` (investigación con
fuentes oficiales) y la regla de coherencia entre páginas: el backlog "Mutación
de producción: guías por stack" ya estaba desarrollado para tres stacks, pero
Go —con ejemplo verificado y mutador de producción documentado en otras dos
páginas desde hace casi un mes— faltaba justo en la página que centraliza esa
guía. No había sincronización pendiente con la plantilla: el único PR abierto,
#37, sigue sin fusionar; no hay PRs nuevos fusionados desde el #36 (ya
documentado aquí el 2026-09-18).

Fuente: go-gremlins/gremlins,
[README y documentación oficial](https://github.com/go-gremlins/gremlins).

### 2026-10-06 — Corrige la contradicción sobre en qué nivel de SDD cae el arnés

En `empezar/que-es.md`, la sección "Dónde encaja: los niveles de SDD" afirmaba
que el arnés vive "entre *spec-first* y *spec-anchor*", citando solo en
general la playlist de BettaTech y el blog de Fowler. Pero `metodo/gherkin.md`
ya tiene, desde el 2026-07-21, un análisis más preciso y con fuente directa
del mismo artículo (Böckeler) que concluye justo lo contrario: el arnés cae
claramente en **spec-anchored**, no en un punto intermedio, porque el
`.feature` queda versionado y trazable como fuente de verdad más allá de la
tarea (el criterio exacto de ese nivel), aunque sin llegar a *spec-as-source*
porque el código lo sigue tallando el `tdd_craftsman` a mano. Las dos páginas
se contradecían sobre el mismo hecho. Se corrige `que-es.md` para que refleje
la misma conclusión que `gherkin.md` y enlace a su análisis completo en vez de
duplicarlo con una versión más vaga y, de paso, errónea.

Motivo: la regla de "no alucines" y de coherencia entre páginas de
`.github/AUTONOMOUS.md` ("la documentación no debe contradecir la
plantilla"), aplicada aquí a dos páginas que se contradecían entre sí; no
había ninguna mejora de sincronización pendiente con la plantilla
— el PR #37 de `TemplateSSDUncleBob` sigue abierto sin fusionar desde el
2026-09-16, y no hay PRs nuevos fusionados desde el #36 (ya documentado aquí
el 2026-09-18).

Fuente: la ya citada en `metodo/gherkin.md` — Birgitta Böckeler, blog de
Martin Fowler,
[«Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl»](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html).

### 2026-10-02 — Cita la fuente oficial de Claude Code sobre verificación en el pilar 3 de Harness Engineering

En `empezar/que-es.md`, el tercer pilar de Harness Engineering ("Verificación
— el arnés se autovalida… porque la IA está entrenada para parecer verosímil,
no para tener razón") era, de los tres, el único que seguía sin una fuente
oficial propia: los otros dos ya la tienen desde entradas anteriores de este
registro — el pilar 2 (orquestación multiagente) cita el post de Anthropic
sobre su sistema de investigación multiagente, y el pilar 1 se apoya
implícitamente en la estructura del propio repo. Se enlaza ahora la guía
oficial de Claude Code, que plantea el mismo argumento desde el ángulo del
agente: sin un cheque que pueda ejecutar él mismo, "parece terminado" es la
única señal disponible, y su patrón de fallo más citado ("the trust-then-verify
gap") es justo una implementación verosímil que no cubre los casos límite. Su
recomendación —no enviar nada que no se pueda verificar— es exactamente la
puerta de tests y mutación que este arnés aplica como enforcement mecánico, no
como sugerencia.

Motivo: paso 3 del protocolo de `.github/AUTONOMOUS.md` (investigación con
fuentes oficiales) y la regla de "no alucines": el pilar "Verificación" ya
estaba desarrollado en el sitio, pero era el único de los tres sin una fuente
oficial propia que respaldara la afirmación sobre por qué la IA necesita
demostrar y no solo parecer convincente. No había ninguna sincronización
pendiente con la plantilla: el único PR nuevo en
`Cenit-Digital/TemplateSSDUncleBob` desde la última sincronización (PR #36,
2026-09-15) es el #37, que sigue abierto sin fusionar a fecha de esta entrada.

Fuente: Claude Code docs,
[«Best practices for Claude Code»](https://code.claude.com/docs/en/best-practices),
secciones "Give Claude a way to verify its work" y "Avoid common failure
patterns".

### 2026-09-29 — Cita la fuente oficial de Anthropic sobre orquestación multiagente en el pilar 2 de Harness Engineering

En `empezar/que-es.md`, el segundo pilar de Harness Engineering
("Orquestación multiagente — un líder que descompone y lanza subagentes con
contexto mínimo") no tenía ninguna fuente propia: la cita al final de la
sección solo apunta, en general, a la playlist de BettaTech y al blog de
Fowler, ninguno de los dos específico sobre por qué un líder + subagentes
funciona. Se enlaza ahora el post oficial de Anthropic sobre su propio
sistema de investigación multiagente, que describe el mismo patrón — líder
que delega, subagentes con su propia ventana de contexto que condensan su
trabajo antes de devolverlo — con una precisión importante para no
sobrestatear la analogía: ese sistema paraleliza la exploración entre
subagentes, mientras que `craftsman_lead` los lanza en secuencia, fase a
fase, porque cada fase (spec → Gherkin → TDD → review → mutación) depende
del artefacto que deja la anterior. No se citan las cifras del post (90,2 %
de mejora, 90 % menos tiempo de investigación) porque miden su propio
sistema de investigación en paralelo, no aplicable sin más a un pipeline
secuencial de una sola feature.

Motivo: paso 3 del protocolo de `.github/AUTONOMOUS.md` (investigación con
fuentes oficiales) y la regla de "no alucines": el pilar "orquestación
multiagente" ya estaba desarrollado en el sitio, pero sin una fuente oficial
propia que respaldara el patrón líder-subagentes, a diferencia de los otros
dos hallazgos de la misma sección (`d0` de Vercel y degradación de
contexto), que sí citan su fuente primaria. No había ninguna sincronización
pendiente con la plantilla: no hay PRs fusionados en
`Cenit-Digital/TemplateSSDUncleBob` desde el #36 (ya documentado el
2026-09-18); el PR #37 sigue abierto sin fusionar a fecha de esta entrada.

Fuente: Anthropic,
[«How we built our multi-agent research system»](https://www.anthropic.com/engineering/multi-agent-research-system)
(13 de junio de 2025).

### 2026-09-25 — Cita la fuente oficial del caso `d0` de Vercel y corrige su cifra de velocidad

En `empezar/que-es.md`, la viñeta "Más herramientas = peor rendimiento" citaba
el caso del agente `d0` de Vercel ("más de 3× de velocidad y un 37 % menos de
tokens") sin enlazar ninguna fuente propia — la única cita de la sección
apunta, al final, a la playlist de BettaTech y al blog de Fowler en general,
ninguno de los dos la fuente primaria del dato. Se enlaza ahora el post
oficial del blog de Vercel y se corrige la cifra de velocidad, que no era
"más de 3×" sino **3,5×** (de 274,8 s a 77,4 s de media): un redondeo que
diluía la magnitud real del resultado. De paso se añaden dos datos del mismo
post que faltaban y acotan mejor la afirmación — que el caso es un agente
text-to-SQL concreto, y que la tasa de éxito de sus pruebas subió del 80 % al
100 % — y se precisa la cifra de tokens (~102k a ~61k) ya presente como
porcentaje.

Motivo: paso 3 del protocolo de `.github/AUTONOMOUS.md` (investigación con
fuentes oficiales) y la regla de "no alucines": el punto del backlog "Más
herramientas = peor rendimiento… Implicación para el diseño de agentes del
arnés" ya estaba desarrollado en el sitio, pero con un dato aproximado y sin
la fuente primaria que el propio protocolo exige citar. No había ninguna
sincronización pendiente con la plantilla: el PR #37 de
`TemplateSSDUncleBob` sigue abierto (sin fusionar) a fecha de esta entrada.

Fuente: Vercel,
[«We removed 80% of our agent's tools»](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools).

### 2026-09-22 — Cita la fuente oficial de "el contexto se degrada, no solo se llena"

En `metodo/handoffs.md` se añade la sección "Por qué el contexto se degrada,
no solo se llena", con cita a la guía oficial de Anthropic sobre ingeniería de
contexto: el motivo técnico (el "context rot": a más tokens en la ventana,
peor la capacidad del modelo de relacionarlos, por cómo escalan las
relaciones por pares en la arquitectura transformer) y la recomendación de
tratar el contexto como recurso finito de rendimientos decrecientes. La guía
describe tres técnicas — compactación, notas estructuradas fuera de la
ventana y arquitectura de subagentes — y esta plantilla ya aplicaba dos sin
citarlas: los subagentes que devuelven un resumen condensado (la regla
anti-teléfono-descompuesto) y los ficheros `progress/*.md` como notas
persistidas. De paso, `empezar/que-es.md` enlaza su mención breve de esta
misma idea a la explicación completa.

Motivo: paso 3 del protocolo de `.github/AUTONOMOUS.md` (investigación con
fuentes oficiales). "Degradación de contexto" es un tema del backlog que ya
tenía una mención breve en `que-es.md` y en `handoffs.md`, pero sin una fuente
oficial citada que respaldara la afirmación — justo la regla de "no
alucines" que pide el protocolo. No hubo sincronización pendiente con la
plantilla: el PR #37 de `TemplateSSDUncleBob` sigue abierto (sin fusionar) a
fecha de esta entrada.

Fuente: Anthropic,
[«Effective context engineering for AI agents»](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
(29 de septiembre de 2025).

### 2026-09-18 — Documenta que `require_approved_spec_to_implement` ya es un opt-out real

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla: la comprobación de
`features/<name>.feature` dentro de `validateFeatureList` —la enforcement
mecánica de `require_approved_spec_to_implement`, la regla por defecto que
exige la spec Gherkin aprobada antes de implementar— corría
**incondicionalmente**, ignorando el flag. Un usuario que declaraba el
opt-out `false` seguía bloqueado con "sin `features/<name>.feature`", un
mensaje que no delataba que su ajuste se había ignorado. Era la última de
las cuatro reglas de `rules` sin enforcement real: el propio comentario que
cerró el guardián simétrico de `require_tests_to_close` en `verify` (PR #31,
ya documentado aquí) había afirmado que esa era "la única" regla declarada
pero no enforzada, pasando por alto ésta. Ahora la comprobación se gatea en
el flag, simétrico a los opt-out de `require_tests_to_close` (#31) y
`require_mutation_to_close` (#29); con la regla en `true` —el default, y lo
que usan los cuatro ejemplos verificados— la conducta no cambia.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla el 2026-09-15, después de
la última sincronización de este tipo registrada aquí (PR #35); config.md es
donde ya se documentan los guardianes previos de esta misma familia, así que
sin esta entrada la doc describía un motor menos estricto del que realmente
hay.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #36 «require_approved_spec_to_implement es un opt-out real, no un flag inerte (4ª regla sin enforcement, hermano de #29/#31)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/36).

### 2026-09-15 — Añade los ejemplos Go y Rust, ausentes desde julio

La plantilla tiene **cuatro** ejemplos de referencia verificados al 100 % de
mutación (`examples/{python,node,go,rust}-notes-cli`, ver su `README.md`),
pero la sección "Ejemplos verificados" de este sitio solo documentaba dos:
Python y Node. `go-notes-cli` y `rust-notes-cli` se añadieron a la plantilla
el 2026-07-18 y el 2026-07-20 respectivamente —antes incluso de la primera
sincronización registrada en este changelog (2026-07-21)— y ninguna ejecución
de este bot los había cubierto desde entonces: un hueco que llevaba dos meses
abierto.

Se añaden `ejemplos/go.md` y `ejemplos/rust.md` (enlazadas en el sidebar de
`astro.config.mjs`), con la misma estructura que las páginas de Python y
Node: qué demuestran, su `harness.config.json`, el diseño del mutador propio
(`tools/mutate.go` sobre `go/scanner`; `tools/mutate.rs`, que además enmascara
los módulos `#[cfg(test)]` colocados junto al código), sus métricas exactas
(Go: 35 tests, 66 mutantes, 0 supervivientes, 1 `// mutate: skip` por mutante
equivalente; Rust: 58 tests, 78 mutantes, 0 supervivientes, sin necesidad de
`skip`) y la recomendación de mutador de producción de cada adaptador
(gremlins, cargo-mutants). De paso, `referencia/faq.md` corrige "hay recetas
para Python, Node/TypeScript y Go" —Rust llevaba su propio adaptador
documentado desde antes, pero la FAQ nunca lo mencionaba— a los cuatro stacks
con ejemplo verificado.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla): la documentación no debe contradecir la plantilla, y afirmar
solo "dos ejemplos" mientras la plantilla ya tiene cuatro es exactamente ese
tipo de desajuste.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #8 «añade examples/go-notes-cli (Go, cero deps, mutación 100%)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/8),
[PR #9 «añade examples/rust-notes-cli (Rust, cero deps, mutación 100%)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/9).

### 2026-09-11 — Documenta el guardián de `mutation.threshold` fuera de rango o no-numérico

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla: `mutation.threshold` —la puntuación
mínima de mutación (proporción de mutantes muertos) que exige la puerta de
cierre, leída tanto por el `mutation_tester` como por el `craftsman_lead`—
era el último campo de `harness.schema.json` sin guardián de forma; su
hermano `targets`, dentro del mismo objeto `mutation`, ya lo tenía (PR #14).
Sin él, tres ediciones a mano equivocadas se colaban en silencio: un número
entrecomillado (`"0.9"`, el mismo desliz que ya cerraron `standalone` y los
flags de `rules`), confundir proporción con porcentaje (`90` en vez de
`0.9`, una puerta imposible de superar) o un valor que ni siquiera es un
número (array, objeto). Ahora un `threshold` presente debe ser un número
entre 0 y 1, o el motor falla explícito nombrando el tipo o el valor
encontrado; omitirlo sigue siendo válido y usa el default (`0.8`).

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla el 2026-09-09, después de la
última sincronización registrada aquí (PR #34); config.md es donde ya se
documentan los guardianes previos de esta misma familia, así que sin esta
entrada la doc describía un motor menos estricto del que realmente hay.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #35 «mutation.threshold no-número o fuera de [0,1] falla legible, no en coerción muda (último campo del schema sin guardián)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/35).

### 2026-09-08 — Documenta el guardián del flag `sdd` no-booleano en `feature_list.json`

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla, hermana directa de los guardianes de
`standalone` (PR #26) y de los flags de `rules` (PR #30), ya documentados en
este registro: `sdd` —el campo que mete una feature en el pipeline SDD y
activa la puerta de aprobación humana sobre `features/<name>.feature`— se
leía como truthy crudo (`f.sdd && ...`), sin validar el tipo. Un booleano
entrecomillado rompía la identidad de dos formas simétricas: un **falso
rojo** (`sdd: "false"`, string truthy, mete en el pipeline a una feature
marcada como NO-SDD y `init` falla apuntando al síntoma —falta el
`.feature`— en vez de a la causa) y, peor, un **falso verde** (`sdd: ""`/`0`/
`null`, falsy, salta en silencio la puerta de aprobación humana y la lista
certifica `válido`). Ahora un `sdd` presente debe ser `true` o `false`, o el
motor falla explícito nombrando el tipo encontrado; la comprobación de aguas
abajo usa `=== true` para no duplicar el `[FAIL]` sobre el `.feature`
cuando la causa real ya es el tipo de `sdd`.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla el 2026-09-05, después de la
última sincronización registrada aquí (PR #33); config.md es donde ya se
documentan los guardianes previos de esta misma familia, así que sin esta
entrada la doc describía un motor menos estricto del que realmente hay.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #34 «el flag sdd de una feature debe ser booleano, no coerción muda que rompe la puerta SDD (hermano de #26/#30)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/34).

### 2026-09-04 — Documenta el guardián de `id` no-escalar en `feature_list.json`

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla, hermana directa del guardián de
`name` (PR #24, ya documentado en este registro): la unicidad de `id`/`name`
(PR #22) normaliza `id` con `String(f.id)` antes de comparar, pero esa
coerción nunca comprobó de qué tipo era el `id` de partida. Un `id`
no-escalar (un objeto o un array) se coaccionaba en silencio y rompía la
identidad de dos formas simétricas: un **falso rojo** (`id:[1]` e `id:1`
colisionan como `"1"` sin serlo) y, peor, un **falso verde** (`id:{}` e
`id:[]` coaccionan a `"[object Object]"` y `""`, no colisionan, y la lista
certificaba `feature_list.json válido` con dos features de identidad rota).
Ahora un `id` presente debe ser `string` o `number`, o el motor falla
explícito nombrando el tipo encontrado; ausente o `null` sigue siendo válido,
porque el campo sigue siendo opcional.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla el 2026-09-02, después de la
última sincronización registrada aquí (PR #32); config.md es donde ya se
documentan los guardianes previos de esta misma familia, así que sin esta
entrada la doc describía un motor menos estricto del que realmente hay.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #33 «el id de una feature debe ser un escalar (hermano de #24)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/33).

### 2026-08-28 — Documenta el guardián contra comandos solo-espacios (`commands.*`)

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla, gemela directa de las dos entradas
anteriores de este registro (PR #29/#31): esos guardianes cazan
`commands.mutate`/`commands.test` vacíos con `!cfg.commands.X`, comprobación
para la que solo `""` es falsy — un valor **solo-espacios** (`"   "`, un
desliz de tecla) es truthy y se leía como "comando declarado", aunque el
ejecutor interno trata un comando en blanco-tras-`trim` como SKIP (status
`0`). El resultado era el mismo falso verde que #29/#31 ya habían cerrado
para `""`, reabierto por un espacio: `mutate` certificaba "Prueba de mutación
superada" sin lanzar mutador, `init` "Todos los tests pasan" sin correr
suite, y `verify` podía certificar el cierre de sesión sobre cualquiera de
los dos. Ahora `loadConfig` recorta con `.trim()` todos los valores de
`commands` una sola vez, así que `"   "` se unifica con `""` en todos los
llamadores; un comando real con espacios de borde se sigue ejecutando igual
tras el recorte.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con
la plantilla). El fix se fusionó en la plantilla el 2026-08-26, después de la
última sincronización registrada aquí (PR #30/#31); config.md es donde ya se
documentan los guardianes previos de esta misma familia, así que sin esta
entrada la doc describía un motor menos estricto del que realmente hay.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #32 «un comando solo-espacios == sin comando, no un falso verde (gemelo de #29/#31)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/32).

### 2026-08-25 — Documenta dos guardianes más del motor (`rules` con flags no-booleanos, `verify` con tests obligatorios)

En `configuracion/config.md` se documentan dos correcciones más de
`.harness/harness.mjs` en la plantilla, de la misma familia de guardianes
contra falsos verdes que las entradas anteriores de este registro: (1) el
guardián de `rules` como objeto (PR #25) no cubría sus **valores** escalares
— un flag entrecomillado como `"require_mutation_to_close": "false"` produce
un string truthy, así que la regla que el usuario quería desactivar seguía
activa y `verify` abortaba con un mensaje que contradecía justo lo que el
usuario había escrito; ahora cada flag presente en `rules` debe ser un
booleano sin comillas o el motor falla explícito nombrando la regla y el tipo;
(2) `verify` —la puerta de cierre de sesión— no enforzaba
`rules.require_tests_to_close` (el default) en ningún sitio: con
`commands.test` vacío, `init` solo avisa y sale `0`, y `verify` certificaba
"Todo verde. Puedes cerrar la sesión." sin que existiera ningún comando de
tests que ejecutar. Es el hermano simétrico del guardián de mutación
documentado en la entrada anterior (PR #29); ahora `verify` aborta nombrando
la causa y las dos salidas legítimas (declarar `commands.test`, o desactivar
la regla).

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). Ambos fixes se fusionaron en la plantilla el 2026-08-21 y el
2026-08-22, después de la última sincronización registrada aquí (PR #28/#29);
config.md es donde ya se documentan los guardianes previos de esta misma
familia, así que sin esta entrada la doc describía un motor menos estricto
del que realmente hay.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #30 «un flag de rules no-booleano falla legible, no en coerción muda que contradice al usuario»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/30),
[PR #31 «verify no da falso verde si los tests son obligatorios pero commands.test está vacío (simétrico a #29)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/31).

### 2026-08-21 — Documenta dos guardianes más del motor (`init` lint sobre árbol vacío, `verify` con mutación obligatoria)

En `configuracion/config.md` se documentan dos correcciones más de
`.harness/harness.mjs` en la plantilla, de la misma familia de guardianes
contra falsos verdes que las entradas anteriores de este registro: (1) la
puerta de lint de `init` corría siempre que hubiera un `commands.lint`
declarado, sin mirar si había código en `paths.tests`/`paths.src` — un clon
recién hecho de la plantilla podía fallar `init` con `[FAIL] Lint con
errores` sobre un árbol todavía vacío, porque muchos linters reales (p. ej.
ESLint con *flat config*) salen con código distinto de cero cuando su patrón
no casa ningún fichero; ahora el gate de lint es simétrico al de tests (PR
#19), que ya tenía este cuidado; (2) `verify` — la puerta de cierre de
sesión — silenciaba en su propio código la puerta de mutación cuando
`rules.require_mutation_to_close` (el default) es `true` pero
`commands.mutate` está vacío, e igualmente imprimía "Todo verde. Puedes
cerrar la sesión." con exit `0`, aunque el comando `mutate` directo ya
fallaba ante esa misma config; ahora `verify` aborta nombrando la causa y las
dos salidas legítimas (declarar `commands.mutate`, o desactivar la regla).

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). Ambos fixes se fusionaron en la plantilla el 2026-08-14 y el
2026-08-17, después de la última sincronización registrada aquí (PR #25/#26/#27);
config.md es donde ya se documentan los guardianes previos de esta misma
familia, así que sin esta entrada la doc describía un motor menos estricto
del que realmente hay.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #28 «init no corre el lint sobre un árbol vacío (simétrico al gate de tests, #19)»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/28),
[PR #29 «verify no da falso verde si la mutación es obligatoria pero commands.mutate está vacío»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/29).

### 2026-08-14 — Documenta tres guardianes más del motor (`rules`, `standalone`, feature SDD sin `name`)

En `configuracion/config.md` se documentan tres correcciones más de
`.harness/harness.mjs` en la plantilla, todas de la misma familia de
guardianes contra falsos verdes que las entradas anteriores de este registro:
(1) `rules` no-objeto (p. ej. `"rules": "estrictas"`) ya no se descarta en
silencio vía `Object.assign` — era el único de los cuatro contenedores de
`harness.schema.json` (`commands`, `paths`, `mutation`, `rules`) sin este
guardián; (2) `standalone` no-booleano (p. ej. `"standalone": "false"`
entrecomillado) ya no se coercía en silencio a `true`, lo que hacía que un
sub-proyecto pensado para heredar el arnés raíz fallara con una ráfaga de
"Falta archivo base" que no señalaba la causa real; de paso, `standalone` se
añade al schema, donde no estaba pese a togglear esa comprobación; (3) una
feature `"sdd": true` sin `name` ya no deriva el fichero fantasma
`features/undefined.feature` en el mensaje de fallo — ahora señala que le
falta el `name` del que derivar `features/<name>.feature`, y si el `name`
está presente pero en blanco ya no duplica el `[FAIL]` que el guardián de
`name` (PR #24) ya reporta.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). Los tres fixes se fusionaron en la plantilla entre el
2026-08-11 y el 2026-08-13, después de la última sincronización registrada
aquí (PR #23/#24); config.md es donde ya se documentan los guardianes previos
de esta misma familia, así que sin esta entrada la doc describía un motor
menos estricto del que realmente hay.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #25 «un rules no-objeto falla legible, no en descarte mudo»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/25),
[PR #26 «un standalone no-booleano falla legible, no en coerción muda»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/26),
[PR #27 «una feature sdd sin name usable culpa al name, no a un fichero fantasma»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/27).

### 2026-08-11 — Documenta dos guardianes más contra falsos verdes en `feature_list.json`

En `configuracion/config.md` se documentan dos correcciones más de
`.harness/harness.mjs` en la plantilla, ambas de la misma familia que la
entrada anterior de este registro (id/name duplicados): (1) `bin/harness
status` descartaba el resultado de `validateFeatureList` y salía siempre con
código `0`, incluso con un `[FAIL]` impreso encima y un mensaje contradictorio
de "sin features definidas todavía" sobre una lista que en realidad estaba
corrupta, no vacía; ahora `status` propaga ese fallo a su exit code, igual que
ya hacía `init`. (2) El guardián de unicidad de `name` solo comparaba valores
que ya eran string, así que un `name` numérico o booleano (p. ej. `123` en vez
de `"123"`) esquivaba el chequeo por completo: dos features con el mismo
`name: 123` pasaban en verde pese a derivar el mismo `features/123.feature`.
Un `name` vacío o en blanco tenía el mismo problema. Ahora cada `name`
presente debe ser un string no vacío o el motor falla explícito.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). Ambos fixes se fusionaron en la plantilla los días 2026-08-07 y
2026-08-09, después de la última sincronización registrada aquí (PR #22);
config.md es donde ya se documentan los guardianes previos de esta misma
familia, así que sin esta entrada la doc describía un motor menos estricto
del que realmente hay.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #23 «status propaga el fallo de feature_list a su exit code, no en falso verde»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/23),
[PR #24 «un name de feature no-string/vacío falla legible, no en falso verde»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/24).

### 2026-08-07 — Documenta el guardián contra `id`/`name` duplicados en `feature_list.json`

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla: `validateFeatureList` reportaba
`[OK] válido` y salida `0` sobre una `feature_list.json` con dos features que
comparten `id` o `name`, aunque ambos campos son claves — los agentes
referencian una feature por su `id`, y el motor deriva de `name` las rutas de
`features/<name>.feature` y `progress/*_<name>.md`. Dos features con el mismo
`name` compartían el mismo `.feature`: la puerta de aprobación humana de una
tapaba a la otra y sus artefactos de progreso se pisaban. Ahora el motor falla
explícito con `[FAIL]`, la misma familia de guardianes que las entradas
anteriores de este registro.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). El fix se fusionó en la plantilla hoy mismo, y config.md es donde
ya se documentan los guardianes previos del motor (commands/paths, mutation,
sustitución de tokens); sin esta entrada la doc no reflejaba esta protección
nueva sobre la fuente de verdad de las features.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #22 «id/name de features duplicados fallan legible, no en falso 'válido'»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/22).

### 2026-08-04 — Documenta que `init` ya corre tests colocados en `src/` (Go, Rust)

En `configuracion/config.md` se documenta otra corrección de
`.harness/harness.mjs` en la plantilla: `init` decidía si ejecutar
`commands.test` mirando solo `paths.tests`. Los stacks que colocan los tests
junto al código (Go: `_test.go` en el paquete; Rust: `#[cfg(test)]` dentro de
cada `.rs`) podían no tener carpeta `tests/` en absoluto, así que el motor
**saltaba** `cargo test`/`go test` con un `[WARN]` y reportaba `[OK]` en verde
aunque hubiera tests rotos en `src/` — el mismo patrón de falso verde que las
entradas anteriores. Ahora `init` corre `commands.test` si hay código en
`paths.tests` **o** en `paths.src`, y solo avisa sin fallar cuando ambos están
vacíos (la plantilla recién clonada).

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). El fix está fusionado en la plantilla el 2026-08-03, un día
después de la última sincronización registrada aquí; sin esta actualización,
la doc seguía describiendo el comportamiento antiguo (solo `paths.tests`)
justo en la sección que explica el guardián de `init`.

Fuente: Cenit-Digital/TemplateSSDUncleBob,
[PR #19 «init corre los tests si viven en src/ (Go/Rust), no solo en tests/»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/19).

### 2026-07-31 — Documenta dos guardianes del motor contra falsos verdes

En `configuracion/config.md` se documentan dos correcciones recientes de
`.harness/harness.mjs` en la plantilla: (1) `commands`/`paths` declarados por
error como string o array (en vez de objeto) ya no se pierden en silencio —
antes el motor podía reportar verde con "no hay comando de tests declarado"
aunque el usuario sí lo hubiera escrito; ahora falla explícito con `[FAIL]` y
código de salida `2`; (2) la sustitución de `{{py}}`/`{{target}}` ya no usa el
patrón de reemplazo con significado especial de `$` en
`String.prototype.replace`, así que un target con `$` en la ruta (habitual en
artefactos JVM/Scala tipo `Outer$Inner`) ya no se corrompe silenciosamente.

Motivo: paso 2 del protocolo de `.github/AUTONOMOUS.md` (sincronización con la
plantilla). Ambos cambios están fusionados en la plantilla y afectan
directamente lo que esta página promete sobre `commands` y los tokens; sin
esta actualización la doc describía un comportamiento (sustitución simple,
sin validación de tipo) que ya no es el real.

Fuentes: Cenit-Digital/TemplateSSDUncleBob,
[PR #18 «commands/paths no-objeto fallan legible»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/18),
[PR #17 «{{target}} con `$` se inserta literal»](https://github.com/Cenit-Digital/TemplateSSDUncleBob/pull/17).

### 2026-07-28 — Mutadores de producción por stack (Python, Java, Rust)

En `metodo/mutacion.md` se añade la sección "Mutadores de producción en otros
stacks". Ya existía la recomendación de StrykerJS para Node/TypeScript de
producción, pero solo eso: se completa con **mutmut** (Python), **PIT/pitest**
(Java/JVM) y **cargo-mutants** (Rust), cada uno con su comando de instalación,
cómo declararlo en `commands.mutate` y qué lo distingue (mutmut prioriza
facilidad de uso; PIT mide *mutation coverage* vía plugin Maven/Gradle;
cargo-mutants se instala como subcomando de Cargo). Se cierra remarcando que el
contrato con el arnés no cambia: `commands.mutate` sigue siendo el único punto
de integración sea cual sea el mutador.

Motivo: cubre "Mutación de producción: guías por stack (StrykerJS, mutmut,
PIT, cargo-mutants…)" del backlog de `.github/AUTONOMOUS.md`, que solo tenía
desarrollado el caso de StrykerJS.

Fuentes: [mutmut docs](https://mutmut.readthedocs.io/),
[PIT (pitest)](https://pitest.org/),
[cargo-mutants](https://mutants.rs/).

### 2026-07-24 — Explica el agent loop: quién ejecuta las herramientas

En `evolucion/bot.md` se añade la sección "El bucle del agente: quién ejecuta
las herramientas". Aclara, con la documentación oficial del Agent SDK, que el
modelo nunca ejecuta código ni toca el disco directamente: decide qué
herramienta usar y con qué parámetros, pero es el proceso que lo envuelve (el
CLI de Claude Code, aquí corriendo dentro de `claude-code-action`) quien la
ejecuta de verdad y le devuelve el resultado. Se conecta con el segundo pilar
de Harness Engineering (orquestación multiagente) ya descrito en
`empezar/que-es.md`: el `craftsman_lead` orquesta subagentes de la misma
manera — el arnés ejecuta, el modelo decide.

Motivo: cubre "El agent loop" del backlog de `.github/AUTONOMOUS.md` (bucle
externo del CLI + bucle agéntico de herramientas; las tools las ejecuta el
arnés, no la LLM), que aún no tenía desarrollo propio.

Fuente: Anthropic, [«Agent SDK overview»](https://code.claude.com/docs/en/agent-sdk/overview),
sección "Agent SDK vs Client SDK".

### 2026-07-21 — Sitúa el arnés en los tres niveles del SDD (Böckeler)

En `metodo/gherkin.md` se añade la sección "Los tres niveles del SDD
(Böckeler)": la distinción de Birgitta Böckeler (Thoughtworks) entre
spec-first, spec-anchored y spec-as-source, y un análisis de dónde cae este
arnés (spec-anchored: el `.feature` queda versionado y trazable como fuente de
verdad, pero el código lo sigue tallando el `tdd_craftsman` a mano vía TDD, no
se regenera desde la spec). De paso se resume cómo el mismo artículo clasifica
Kiro, GitHub Spec Kit y Tessl frente a esos tres niveles.

Motivo: cubre "Niveles de SDD (Martin Fowler / Birgitta Böckeler)" del backlog
de `.github/AUTONOMOUS.md`, que aún no tenía desarrollo propio, y sitúa
explícitamente el método frente al panorama de herramientas SDD (otro punto
del mismo backlog), sin necesidad todavía de una comparativa completa aparte.

Fuente: Birgitta Böckeler, blog de Martin Fowler,
[«Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl»](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html).

### 2026-07-17 — Añade la notación EARS a la fase de spec conversada

En `metodo/spec.md` se añade la sección "EARS: frasear requisitos sin
ambigüedad": las cinco plantillas de EARS (ubicua, guiada por estado, guiada
por evento, característica opcional, comportamiento no deseado) y cómo la
plantilla completa (`While…when…the <sistema> shall…`) mapea casi
literalmente a Given/When/Then. Se conecta con la regla ya existente de que
toda afirmación del `project-spec.md` debe poder convertirse en un escenario
comprobable.

Motivo: es un tema del backlog de `.github/AUTONOMOUS.md`
("Notación EARS para requisitos y su traducción directa a tests") que aún no
tenía desarrollo propio. EARS da al `spec_partner` una sintaxis restringida
concreta para detectar afirmaciones ambiguas antes de que lleguen a Gherkin.

Fuente: Alistair Mavin, [«EARS: Easy Approach to Requirements Syntax»](https://alistairmavin.com/ears/)
(publicada originalmente en Rolls-Royce PLC, RE'09, 2009).

### 2026-07-14 — Documenta la memoria organizacional (el tercer bucle)

Nueva página `evolucion/memoria-organizacional.md` (más su entrada en el
sidebar): qué es el repositorio privado `SistemaDeMemoriaUncleBob`, cómo su
bot mensual destila patrones validados del histórico de los proyectos
(descubrimiento dinámico de repos por la API, máximo 1-2 patrones por
ejecución con origen verificable, fusión siempre humana) y cómo cada proyecto
los consume en el paso 2bis de su Protocolo de arranque.

Motivo: el sistema de memoria organizacional se implementó hoy en la
organización (la plantilla y WebEmpresa ya llevan el paso 2bis y sus scripts
de sincronización); esta documentación pública describe el mecanismo — el
contenido de la memoria es privado por diseño, porque destila proyectos de
cliente.

Fuentes: [Claude Code GitHub Action](https://code.claude.com/docs/en/github-actions);
[fine-grained PATs de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens);
implementación: [Cenit-Digital/SistemaDeMemoriaUncleBob](https://github.com/Cenit-Digital/SistemaDeMemoriaUncleBob) (privado).

### 2026-07-14 — Añade "Loop Engineering" a la puerta humana

En `metodo/puerta-humana.md` se añade la sección "Loop Engineering: HITL en la
puerta, HOTL en el resto". Cubre un tema del backlog que aún no estaba
desarrollado: la diferencia entre *human-in-the-loop* (el sistema se detiene y
espera aprobación) y *human-on-the-loop* (el sistema corre solo y el humano
supervisa e interviene solo ante una excepción). Se conecta con el diseño real
del arnés: una única puerta HITL sobre el `.feature` de Gherkin, y HOTL para el
resto del ciclo (TDD, review, mutación), donde el humano supervisa vía
`progress/*.md` en vez de aprobar paso a paso.

Motivo: es la primera idea de la playlist de BettaTech
(*"¿Qué es esto del Loop Engineering?"*, vídeo 1) y todavía no tenía una
sección propia, a pesar de estar en el backlog de `.github/AUTONOMOUS.md`.

Fuentes: BettaTech, [«¿Qué es esto del Loop Engineering?»](https://www.youtube.com/watch?v=18FeGXyB-sI);
webreactiva, [«Loop engineering: qué es y en qué se diferencia del harness»](https://www.webreactiva.com/blog/loop-engineering);
n8n, [«Human-in-the-Loop vs. Human-on-the-Loop»](https://blog.n8n.io/human-in-the-loop-vs-human-on-the-loop/).

### 2026-07-10 — Corrige enlaces rotos en "Introducción"

En `empezar/introduccion.md`, la sección "Por dónde seguir" enlazaba a slugs
que no existen (`empezar/que-es-el-arnes-sdd/`, `metodo/flujo-completo/`).
El build de Astro no lo detecta porque no hay comprobador de enlaces
configurado, así que era un 404 silencioso desde la primera página que lee
cualquier persona. Corregido a los slugs reales del sidebar
(`empezar/que-es/`, `metodo/flujo/`, ver `astro.config.mjs`).

### 2026-07-10 — Génesis

Creación de la plantilla agnóstica al lenguaje y de esta documentación viva.

Qué entró en esta primera versión, según el `README`:

- Un **motor de cero dependencias** (`.harness/harness.mjs`, solo Node ≥ 18) que lee `harness.config.json` y ejecuta los comandos de tu stack. El proceso, los agentes y las puertas son fijos; lo único que cambia por proyecto son los comandos.
- **Adaptadores** para distintos stacks en `.harness/adapters/` (Python, Node y genérico), de modo que el mismo arnés sirve para Python, Node/TS, Go, Rust, Java…
- **Dos ejemplos ejecutables, verificados al 100 %**:
  - `examples/python-notes-cli` — Python (stdlib), 47 tests, mutación 100 %.
  - `examples/node-notes-cli` — Node/JS (cero deps), 29 tests, mutación 100 %.
- Esta **documentación viva**, publicada y ampliada de forma continua.

El método que sostiene todo esto es el flujo de Robert C. Martin (Uncle Bob), destilado por BettaTech: **conversar la spec, destilarla en Gherkin, tallar con TDD estricto, podar con juicio (review) y validar con prueba de mutación.** Con una sola puerta de aprobación humana en el punto de máximo apalancamiento: el contrato Gherkin.

## Cómo añadir una entrada

Cuando cierres una mejora, añade tu entrada arriba del todo, justo debajo del título **Entradas**. Respeta el formato `fecha — resumen — enlace al PR` y no toques las entradas anteriores.

Para entender el flujo completo antes de proponer un cambio, revisa el [método](/DocsTemplateSSDUncleBob/metodo/tdd/).
