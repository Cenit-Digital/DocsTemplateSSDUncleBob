---
title: Alcance, decisiones y evidencia
description: Fuera de alcance explícito, cola de decisiones para lo que no decide el agente, verificación dentro de cada tarea y evidencia observada en cada casilla.
---

La v0.8 añade al bloque gestionado de `AGENTS.md` cuatro reglas que nacen de una crítica conocida al desarrollo guiado por especificaciones: si solo se verifica con tests, el agente añade lo que nadie pidió y se pierde el control del producto.

Fuente: el bloque gestionado ([`.harness/agents-block.md`](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/.harness/agents-block.md)) y el [ADR 0003](https://github.com/Cenit-Digital/TemplateSSDUncleBob/blob/v0.8.2/docs/decisiones/0003-absorcion-rsc-harness.md) de la plantilla.

## Fuera de alcance

El issue dice qué queda **fuera de alcance**. Lo que no pide ningún criterio no se construye. Tampoco las «mejoras» de seguridad, UX o producto que nadie pidió.

## Cola de decisiones

Una decisión de producto, negocio o arquitectura que el plan no cubre **no la toma el agente**:

- La anota en la sección «Cola de decisiones» del issue, con opciones y una recomendación.
- Sigue con lo que no depende de ella y la presenta al cerrar.
- Si bloquea una tarea, la aparca y sigue con las independientes.

## Verificación dentro de cada tarea

No solo al final. Cada tarea sigue el bucle: construir, comprobar, **medir el riesgo colateral**, revisar y corregir. El riesgo colateral es qué más usa lo que cambias:

```bash
node .harness/impacto-tareas.mjs --files <rutas>
```

## Evidencia observada

Cada casilla del plan se marca con **lo que se vio**: el comando y su salida, el test, la captura. Nunca con «debería funcionar».

La plantilla de issue de la v0.8 ya trae las secciones «Fuera de alcance» y «Cola de decisiones».
