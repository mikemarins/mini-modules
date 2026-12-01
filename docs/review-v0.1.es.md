# Revisión crítica de la propuesta MMF v0.1.0

**Fecha:** 1 de diciembre de 2026
**Documento revisado:** *Mini Modules Framework (MMF) — borrador conceptual v0.1.0*
**Resultado:** la visión es sólida; el alcance y la estrategia de producto necesitan cambiar antes de escribir código.

---

## 1. Resumen en una línea

La idea correcta no es "otro framework de spec-driven development con IA" (ese mercado ya tiene dueños), sino **la capa de enforcement determinista que falta debajo de todos ellos**: un verificador que corre en CI y bloquea un PR cuando el código, las pruebas o el agente se salen de lo aprobado.

## 2. El contexto que cambia todo

Cuando se escribió v0.1 quedó pendiente la investigación comparativa (§16, §18). Hecha esa investigación:

| Proyecto | Qué resuelve | Relación con MMF |
|---|---|---|
| **GitHub Spec Kit** (~100K+ estrellas, 1.0 publicada) | Flujo constitución → spec → plan → tareas → implementación, integrado con ~30 agentes | Cubre casi todo el *Requirements / Use Case / AI Development Engine* |
| **OpenSpec** (Fission AI, ~65K estrellas, MIT) | Specs vivas en `openspec/specs/` + propuestas de cambio con *deltas* en `openspec/changes/`, enfocado en brownfield | Cubre *Living Requirements*, *Change Management* y reconciliación de specs |
| **AGENTS.md** (estándar abierto, leído por Codex, Cursor, Copilot, Jules, Amp, etc.) | Un solo archivo de instrucciones para cualquier agente | Es el canal de distribución que MMF debe usar, no reinventar |
| **OpenFastTrace**, StrictDoc, sphinx-needs | Trazabilidad requisito → código → prueba mediante *tags* en el código fuente | Probaron hace años el modelo de trazabilidad que MMF necesita |
| CODEOWNERS + branch protection + required checks | Aprobaciones humanas auditables | Es el *Governance Engine* de aprobaciones que ya existe gratis |

**Conclusión:** competir en "generar requisitos, casos de uso y skills con IA" es entrar tarde contra proyectos con decenas de miles de usuarios. Pero **ninguno de ellos bloquea de forma determinista** un PR que viola el alcance o reescribe la spec para justificar el código. Spec Kit y OpenSpec son *flujos de trabajo* que el agente sigue (o no). Ahí está el hueco, y es exactamente el principio más valioso de tu documento.

## 3. Lo que está bien y se mantiene

1. **"El código no tiene autoridad para modificar requisitos aprobados"** (§3.1). Es la idea más original y valiosa del documento. Se vuelve el principio #1.
2. **"Las instrucciones por sí solas no constituyen un mecanismo de seguridad"** (§7, §9). Correcto, y es el diferenciador real frente a Spec Kit/OpenSpec/skills.
3. **Separar normativo vs observado vs inferido** (§3.2, §6). Indispensable para legacy y para no convertir alucinaciones en requisitos.
4. **Relaciones confirmadas vs candidatas** en el grafo (§5). Honesto y necesario.
5. **Mini Module como unidad de gobernanza, no física** (§8). Correcto: no obligar a reorganizar el repo.
6. **Local-first, agnóstico de lenguaje y de agente** (§1).
7. **Dogfooding desde el día uno** (§14).
8. **La IA nunca sustituye validaciones deterministas** (§9.1).

## 4. Lo que cambiaría y por qué

### 4.1 Alcance: de 9 motores y 14 paquetes a 1 verificador
**Problema.** 9 engines, 14 paquetes `@mmf/*`, 3 productos y 7 fases. Para un proyecto open source que empieza, eso garantiza no llegar nunca a algo usable. La gente adopta herramientas que resuelven *un* dolor en 5 minutos.
**Cambio.** El MVP es un CLI (`mmf`) con tres comandos: `check` (estructura y trazabilidad), `diff` (gate de PR) y `trace` (matriz). Sin IA. Todo lo demás es roadmap.
**Por qué.** Lo determinista es lo que nadie más ofrece y lo que da confianza; la generación con IA es commodity y la hacen mejor los agentes mismos.

### 4.2 Posicionamiento: complementar Spec Kit/OpenSpec, no competir
**Cambio.** MMF lee sus propios archivos y, en una fase posterior, también `openspec/specs/**` y las specs de Spec Kit mediante adaptadores. Mensaje: *"Usa el flujo de specs que quieras; MMF verifica que se cumpla."*
**Por qué.** Te subes a una base instalada de >150K estrellas en vez de pedirle a la gente que migre.

### 4.3 La integración con agentes no puede ser la fase 5
**Problema.** El roadmap deja MCP/agentes para la fase 5. Pero los agentes *son* el usuario.
**Cambio.** Desde la fase 1: `mmf init` escribe un bloque en `AGENTS.md` que le dice al agente cómo encontrar specs, cómo etiquetar código y qué no puede tocar. MCP viene después, como capa de conveniencia.

### 4.4 La trazabilidad no debe vivir dentro del requisito
**Problema.** El YAML de ejemplo pone `implementation: AuthService.LoginAsync` y `tests: [AUTH-TEST-001]` dentro del requisito. Eso se desincroniza en el primer refactor (renombrar un método rompe el enlace sin que nadie lo note), y obliga a editar el requisito aprobado cada vez que cambia el código, lo cual contradice el principio #1.
**Cambio.** El enlace vive **en el código y en las pruebas**, como tag: `// @req REQ-AUTH-001`. El grafo se *deriva* escaneando el repo (modelo probado por OpenFastTrace). `traceability.json` se vuelve un artefacto generado, no un archivo editado a mano.
**Por qué.** Una sola fuente de verdad por relación, ubicada junto a lo que cambia.

### 4.5 La aprobación no puede ser un campo que el agente edita
**Problema.** `status: approved` y `approval.required: true` son texto en un archivo que el agente puede escribir. Si el agente cambia `draft` → `approved`, la gobernanza se cae.
**Cambio.** La aprobación es **un hecho de Git**: un PR que toca `specs/` requiere revisión de CODEOWNERS (humanos) y branch protection. MMF verifica lo que sí puede verificar de forma determinista:
- un PR que cambia código **y** specs aprobadas a la vez se bloquea salvo que lleve una etiqueta explícita (p. ej. `spec-change`), que solo puede poner un humano;
- un PR no puede borrar pruebas sin etiqueta;
- un PR no puede tocar archivos fuera de los módulos declarados.
**Por qué.** No reinventar un sistema de aprobaciones; reutilizar el que ya es auditable.

### 4.6 Formato: Markdown con frontmatter, no YAML puro
**Problema.** Requisitos en YAML puro son incómodos de leer y revisar en un PR.
**Cambio.** Cada requisito es un `.md` con frontmatter YAML (metadatos procesables) y cuerpo en prosa (criterios de aceptación con *Given/When/Then* o EARS). Validado con JSON Schema.
**Por qué.** Legible por humanos, procesable por máquinas, revisable en GitHub, y es el mismo formato que usan Spec Kit/OpenSpec, lo que facilita los adaptadores.

### 4.7 La carpeta del módulo es demasiado pesada
**Problema.** 13 carpetas por módulo (`requirements/`, `use-cases/`, `business-rules/`, `policies/`, `skills/`, `evidence/`, `changes/`…). Nadie va a crear eso para empezar.
**Cambio.** Mínimo obligatorio: `module.yaml` + requisitos. Todo lo demás opcional. Las solicitudes de cambio van a nivel repo (`.mmf/changes/`), porque los cambios suelen cruzar varios módulos. La evidencia de validación son artefactos de CI, no archivos commiteados (cada corrida ensuciaría el historial).

### 4.8 IDs secuenciales chocan en ramas paralelas
**Problema.** `REQ-AUTH-007` creado en dos ramas a la vez → colisión.
**Cambio.** El CLI detecta duplicados y falla. Se permite cualquier ID que cumpla un patrón (`REQ-AUTH-007` o `REQ-AUTH-otp-validation`). Se recomiendan IDs descriptivos para equipos grandes.

### 4.9 El Module Health Score debe esperar
**Problema.** Un índice ponderado (25 %, 20 %…) invita a la ley de Goodhart. "Cobertura mínima 80 %" es precisamente la métrica que un agente optimiza escribiendo pruebas triviales. Además los indicadores no están definidos (¿qué es "Seguridad 90 %"?).
**Cambio.** v0 usa **gates binarios** (pasa/no pasa) y reportes de cobertura de requisitos (cuántos requisitos aprobados tienen implementación y prueba etiquetadas). MHS queda como propuesta para cuando haya datos reales.

### 4.10 Stack: Nx es excesivo para empezar
**Cambio.** Un solo paquete TypeScript, distribuible con `npx mmf`. Workspaces cuando haya ≥2 paquetes reales. Node + TS sigue siendo buena elección (mismo ecosistema que OpenSpec, Spec Kit tiene CLI en Python).

### 4.11 Idioma
**Cambio.** Para "muchísimas personas": README, spec y CLI en **inglés**, con `README.es.md` y documentación en español como ciudadano de primera clase. Ser el proyecto de este tipo con mejor soporte en español es un diferenciador real en LatAm.

### 4.12 Nombre
"Module" choca con módulos de Angular, Nx, Go, ES modules y NestJS. No es bloqueante, pero conviene decidirlo antes de publicar en npm. Mantengo *Mini Modules / `mmf`* en el repo; queda como decisión abierta (ADR-0007).

### 4.13 Licencia y modelo
**Cambio.** Apache-2.0 para spec y CLI (concesión de patentes explícita, aceptable para empresas). Studio comercial queda fuera de este repo. No anunciar "open core" hasta tener usuarios.

## 5. Nuevo roadmap propuesto

| Fase | Entrega | Criterio de "listo" |
|---|---|---|
| **0.1** (este repo) | Formato v0 + `mmf check / diff / trace / init` + GitHub Action | Corre sobre el ejemplo y sobre sí mismo |
| **0.2** | Adaptadores de lectura OpenSpec y Spec Kit; reporte en el PR (comentario) | Un repo con OpenSpec obtiene gate sin migrar |
| **0.3** | Límites de dependencias entre módulos (imports TS/C#) | Bloquea un import no autorizado |
| **0.4** | Servidor MCP: `mmf_context(module)`, `mmf_check()` para que el agente se auto-verifique | Un agente consulta su alcance antes de editar |
| **0.5** | Ingeniería inversa asistida por IA: genera *candidatos* (`status: proposed`) desde código legacy | Nunca crea `approved` |
| **1.0** | Spec estable, compatibilidad garantizada | — |

Studio, dashboard, PostgreSQL, grafos y Kubernetes: fuera del roadmap hasta tener adopción.

## 6. Qué decisiones de §17 se pueden aprobar ya

- ✅ Visión (reformulada como capa de verificación).
- ✅ Principio de no autoridad del código sobre requisitos aprobados.
- ✅ Separación de responsabilidades (aplicada vía CI y CODEOWNERS, no vía prompts).
- ✅ Soporte legacy (pero como fase 0.5, y solo generando candidatos).
- ⚠️ Generación automática de casos de uso y pruebas: delegar a los agentes / Spec Kit / OpenSpec.
- ⚠️ MHS: pospuesto.
- ⚠️ Stack: TypeScript sí, Nx no por ahora.
- ⚠️ Tres productos: solo spec + CLI en este repo.

Las decisiones están registradas como ADRs en [`docs/decisions/`](decisions/).
