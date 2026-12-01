# Mini Modules Framework (MMF)

**AI Software Governance & Validation Framework**  
**Versión:** 0.1.0 — borrador conceptual  
**Fecha:** 1 de diciembre de 2026  
**Estado:** pendiente de revisión y aprobación

## 0. Propósito del documento

Consolidar la propuesta de Mini Modules como framework de gobernanza, generación y validación del software desarrollado con inteligencia artificial. Este documento recoge las ideas discutidas y sirve como base para las especificaciones fundacionales. Los nombres, tecnologías, políticas, métricas y fases son propuestas, no decisiones definitivas ni funcionalidades implementadas.

## 1. Visión y objetivos

Mini Modules pretende evolucionar del desarrollo asistido por IA (*AI-assisted development*) al desarrollo de software con IA gobernado (*Governed AI Software Development*).

El framework mantendrá vinculados, versionados y sincronizados los requisitos, casos de uso, reglas de negocio, arquitectura, contratos, código, documentación y pruebas durante todo el ciclo de vida del software.

**Principio central:** ninguna modificación de código debería realizarse sin conocer su propósito, alcance, impacto y mecanismo de validación.

Objetivos:

- Generar automáticamente propuestas de requisitos, casos de uso, pruebas y skills especializadas.
- Controlar qué archivos, componentes y dependencias puede modificar cada agente.
- Detectar inconsistencias entre especificaciones aprobadas e implementación real.
- Mantener trazabilidad bidireccional y evidencias verificables.
- Facilitar la incorporación de proyectos nuevos y legacy.
- Reducir errores, regresiones y cambios funcionales no autorizados.
- Ser independiente del lenguaje, proveedor de IA y agente de programación.
- Priorizar una arquitectura local-first, abierta y extensible.

## 2. Arquitectura conceptual

```mermaid
flowchart TD
    A[Intención humana / necesidad de negocio] --> B[Requirements Engine]
    B --> C[Use Case Engine]
    C --> D[Module Architecture Engine]
    D --> E[AI Development Engine]
    E --> F[Validation & Governance Engine]
    F -->|Aprobado| G[Módulo aprobado y versionado]
    F -->|Incumplimiento| H[Corrección o revisión]
    H --> E
    G -->|Evolución y reconciliación| B
    T[Software Traceability Graph] --- B
    T --- C
    T --- D
    T --- E
    T --- F
```

| Componente | Responsabilidad |
|---|---|
| Requirements Engine | Generación, versionado y evolución de requisitos |
| Use Case Engine | Casos de uso y criterios de aceptación |
| Module Architecture Engine | Contratos, dependencias y límites |
| AI Development Engine | Skills, generación y modificación controlada de código |
| Validation Engine | Compilación, pruebas, análisis estático y seguridad |
| Governance Engine | Políticas, autorizaciones y bloqueos |
| Traceability Engine | Relaciones, evidencias y análisis de impacto |
| Documentation Engine | Generación y reconciliación documental |
| Change Management Engine | Solicitudes de cambio, aprobaciones y auditoría |

## 3. Requisitos vivos (Living Requirements)

Los requisitos serán entidades persistentes y estructuradas, no solamente texto en documentos. Podrán generarse a partir de intenciones humanas, historias de usuario, solicitudes de cambio o análisis de código existente.

Ejemplo: módulo de autenticación mediante correo electrónico y contraseña.

| ID | Requisito | Tipo |
|---|---|---|
| REQ-AUTH-001 | Autenticar mediante correo y contraseña | Funcional |
| REQ-AUTH-002 | Validar las credenciales | Funcional |
| REQ-AUTH-003 | Generar una sesión autenticada | Funcional |
| REQ-AUTH-004 | Almacenar contraseñas mediante hashing seguro | Seguridad |
| REQ-AUTH-005 | Limitar intentos fallidos | Seguridad |
| REQ-AUTH-006 | Registrar eventos de autenticación | Auditoría |

Ejemplo de definición:

```yaml
id: REQ-AUTH-001
version: 1.0.0
module: authentication
type: functional
status: approved
description: >
  El sistema debe permitir la autenticación
  mediante correo electrónico y contraseña.
useCases:
  - UC-AUTH-001
implementation:
  - AuthService.LoginAsync
tests:
  - AUTH-TEST-001
  - AUTH-TEST-002
approval:
  required: true
```

Cada requisito debe poder relacionarse con su origen, módulo, casos de uso, contratos, implementación, pruebas, versión y aprobación. Como ampliación para revisión se proponen los estados `draft`, `proposed`, `approved`, `superseded` y `rejected`.

### 3.1 Evolución automática de requisitos

Ejemplo: solicitud CHG-001 para incorporar autenticación multifactor mediante OTP.

| Elemento | Impacto detectado |
|---|---|
| REQ-AUTH-001 | Proponer modificación |
| REQ-AUTH-007 | Proponer requisito nuevo de validación OTP |
| UC-AUTH-001 | Actualizar flujo de inicio de sesión |
| UC-AUTH-004 | Proponer caso de uso de verificación OTP |
| Contrato de autenticación | Revisar compatibilidad y proponer modificación |
| Pruebas de autenticación | Proponer nuevas pruebas y actualizar las afectadas |

**Restricción fundamental:** el código no tiene autoridad para modificar automáticamente los requisitos aprobados. Un agente podría introducir un defecto y luego modificar los requisitos para justificarlo. La reconciliación detectará diferencias y propondrá cambios, sin sustituir la aprobación correspondiente.

### 3.2 Flujo de reconciliación propuesto

```mermaid
flowchart TD
    A[Cambio detectado] --> B[Analizar diferencias e impacto]
    B --> C{Coincide con requisitos aprobados?}
    C -->|Sí| D[Actualizar evidencia y documentación derivada]
    C -->|No| E[Generar propuesta de cambio]
    E --> F{Cambio autorizado?}
    F -->|Sí| G[Versionar requisitos y casos de uso]
    F -->|No| H[Marcar incumplimiento y bloquear integración]
    G --> I[Implementar y validar]
```

Se distinguirán las especificaciones normativas aprobadas, los hechos observados en el código y las inferencias de la IA. No se asumirá que una inferencia constituye un requisito real del negocio.

## 4. Generación automática de casos de uso

El Use Case Engine generará actores, precondiciones, flujos principales, flujos alternativos, excepciones, reglas de negocio, postcondiciones y criterios de aceptación.

### Ejemplo: UC-AUTH-001 — Iniciar sesión

- Versión: 1.0.0.
- Actor: usuario registrado.
- Requisito asociado: REQ-AUTH-001.
- Precondición: cuenta activa.
- Flujo principal:
  1. El usuario introduce sus credenciales.
  2. El sistema valida los datos.
  3. El sistema verifica las credenciales.
  4. El sistema genera un token.
  5. El usuario obtiene acceso.
- Flujos alternativos: credenciales incorrectas, cuenta bloqueada, usuario inexistente.
- Postcondición: sesión autenticada y evento de acceso registrado.

Una definición estructurada podrá alimentar diagramas de flujo y secuencia UML, historias de usuario, pruebas funcionales, unitarias, de integración y end-to-end, además de documentación técnica y funcional.

### 4.1 Generación de escenarios de prueba

```gherkin
Feature: Autenticación de usuarios

  @REQ-AUTH-001 @UC-AUTH-001
  Scenario: Inicio de sesión exitoso
    Given un usuario registrado y activo
    When introduce credenciales válidas
    Then obtiene un token de acceso

  @REQ-AUTH-002
  Scenario: Credenciales incorrectas
    Given un usuario registrado
    When introduce una contraseña incorrecta
    Then el acceso debe ser rechazado

  @REQ-AUTH-005
  Scenario: Cuenta bloqueada
    Given un usuario con una cuenta bloqueada
    When intenta iniciar sesión
    Then el acceso debe ser denegado
```

Adaptadores podrán generar propuestas de pruebas para xUnit (.NET), Vitest (TypeScript) y Playwright (end-to-end). La generación no garantiza por sí misma que las pruebas sean correctas ni suficientes: deberán validarse y conservar su relación con criterios de aceptación aprobados.

## 5. Software Traceability Graph

El grafo representa relaciones entre objetivos, requisitos, casos de uso, reglas, contratos, archivos, símbolos, pruebas, cambios y evidencias.

```mermaid
flowchart TD
    A[Objetivo de negocio] --> B[REQ-AUTH-001]
    B --> C[Caso de uso]
    B --> D[Regla de negocio]
    C --> E[AuthService.cs]
    D --> E
    C --> F[AuthTests.cs]
    D --> F
    E --> G[Evidencia de validación]
    F --> G
```

Consultas que deberá facilitar:

- ¿Qué requisitos no están implementados o no tienen evidencia de validación?
- ¿Qué código carece de un requisito o justificación técnica asociada?
- ¿Qué pruebas deben ejecutarse al modificar un método?
- ¿Qué módulos dependen de un contrato?
- ¿Qué casos de uso podrían verse afectados al eliminar una propiedad?
- ¿Qué documentación quedó desactualizada?
- ¿Qué funcionalidad se introdujo sin autorización?

El análisis de impacto debe realizarse, cuando sea posible, antes de generar código. No toda dependencia semántica puede inferirse estáticamente, por lo que los resultados deberán distinguir relaciones confirmadas y candidatas.

## 6. Tres modalidades de ingeniería

| Modalidad | Flujo | Propósito |
|---|---|---|
| Forward Engineering | Requisitos → casos de uso → arquitectura → código → pruebas | Desarrollo nuevo |
| Reverse Engineering | Código → análisis → casos de uso inferidos → requisitos candidatos | Incorporación de sistemas existentes |
| Continuous Reconciliation | Especificaciones aprobadas ↔ implementación real | Detectar y resolver inconsistencias |

Para proyectos legacy (por ejemplo Angular, .NET Framework 4.8 y .NET 10), se analizarán endpoints, servicios, entidades, dependencias y reglas de negocio. Se reconstruirá una propuesta de documentación, separando hechos comprobados, inferencias y aspectos que necesitan confirmación humana.

## 7. Skills dinámicas y especializadas

Las skills podrán generarse a partir del contexto, requisitos, contratos y políticas de cada proyecto o módulo.

| Skill | Responsabilidad |
|---|---|
| Requirement Analyst | Analizar y proponer requisitos |
| Use Case Designer | Generar casos de uso |
| Business Rules Analyst | Identificar reglas de negocio |
| Software Architect | Definir contratos y arquitectura |
| Impact Analyzer | Evaluar cambios y dependencias |
| Code Generator | Implementar funcionalidades autorizadas |
| Code Reviewer | Revisar código generado |
| Test Generator | Generar pruebas |
| Security Auditor | Detectar incumplimientos de seguridad |
| Documentation Sync | Sincronizar documentación |
| Legacy Analyzer | Reconstruir especificaciones existentes |
| Governance Auditor | Verificar cumplimiento del framework |

Cada skill tendrá entradas y salidas estructuradas, responsabilidades, permisos y restricciones. Podrá tener un `SKILL.md` y metadatos procesables por el framework.

Separación de responsabilidades:

- El analista de requisitos no modifica código fuente.
- El generador de código no modifica unilateralmente las pruebas de aceptación aprobadas.
- El revisor no aprueba su propio cambio.
- Ninguna skill puede concederse permisos adicionales por sí misma.
- El motor de gobernanza debe aplicar restricciones fuera del prompt; las instrucciones por sí solas no constituyen un mecanismo de seguridad.

## 8. Anatomía de un Mini Module

Un Mini Module es una unidad de gobernanza asociada a una capacidad funcional o técnica. No tiene que ser un microservicio ni una librería físicamente independiente.

```text
authentication/
├── module.yaml          # Identidad y configuración
├── requirements/        # Requisitos versionados
├── use-cases/           # Casos de uso
├── business-rules/      # Reglas de negocio
├── contracts/           # Contratos de entrada y salida
├── architecture/        # Decisiones arquitectónicas
├── policies/            # Políticas y restricciones
├── skills/              # Skills especializadas
├── src/                 # Implementación
├── tests/               # Pruebas automatizadas
├── documentation/       # Documentación generada
├── changes/             # Historial de modificaciones
├── evidence/            # Evidencias de validación
└── traceability.json    # Relaciones entre elementos
```

Esta estructura es conceptual. En proyectos existentes se podrán referenciar archivos ubicados en otras rutas del repositorio, sin obligar a reorganizar su código.

Cada módulo tendrá una responsabilidad, contratos, dependencias autorizadas, permisos de modificación, pruebas y mecanismos de control de cambios.

## 9. Governance Engine

El motor debe poder bloquear integraciones que incumplan políticas, independientemente de la evaluación de la IA. La aplicación efectiva de estas restricciones requerirá mecanismos externos al agente, como validación del diff y controles obligatorios de CI.

```yaml
governance:
  policies:
    requireRequirement: true
    requireUseCase: true
    requireImpactAnalysis: true
    requireTests: true
    requireHumanApprovalOnContractChange: true
    allowUnapprovedDependencies: false
    allowUnauthorizedFileChanges: false
    allowTestDeletion: false
    minimumCodeCoverage: 80
```

### 9.1 Ejemplo de reporte de gobernanza

**Authentication v1.2.0 — BLOQUEADO (ejemplo ilustrativo)**

| Control | Resultado |
|---|---|
| Requisitos vinculados | Aprobado |
| Casos de uso actualizados | Aprobado |
| Contratos compatibles | Aprobado |
| Pruebas unitarias | Aprobado |
| Pruebas de integración | Aprobado |
| Cobertura mínima | Aprobado |
| Dependencias autorizadas | Aprobado |
| Análisis de seguridad | Aprobado |
| Archivos fuera del módulo modificados | Incumplimiento |
| Cambio funcional sin aprobación | Incumplimiento |

Resultado: 8 de 10 controles aprobados. Integración rechazada por dos incumplimientos.

La aprobación de una IA nunca sustituirá las validaciones deterministas disponibles: compiladores, analizadores estáticos, pruebas automatizadas y verificaciones de políticas.

## 10. Module Health Score (MHS)

Indicador ponderado de la salud integral de un módulo, no únicamente de la calidad de su código.

| Indicador | Peso propuesto | Ejemplo |
|---|---:|---:|
| Cobertura de requisitos | 25 % | 95 % |
| Cobertura de pruebas | 20 % | 85 % |
| Cumplimiento arquitectónico | 20 % | 100 % |
| Seguridad | 15 % | 90 % |
| Sincronización documental | 10 % | 70 % |
| Trazabilidad | 10 % | 95 % |

Fórmula: `MHS = suma(peso × puntuación / 100)`.

Resultado ilustrativo: **90.75 / 100**. Umbrales propuestos: 90 o más, salud alta; 70 a menos de 90, requiere mejoras; menos de 70, salud deficiente.

Los pesos y umbrales serán configurables. El índice es informativo y nunca compensará un incumplimiento crítico con puntuaciones altas en otras dimensiones. La definición exacta de cómo medir cada indicador queda pendiente.

## 11. Arquitectura tecnológica

Propuesta inicial: monorepo Nx con Node.js y TypeScript, Git, JSON Schema y almacenamiento local. El framework será independiente del stack de los proyectos que analice.

| Paquete | Responsabilidad |
|---|---|
| `@mmf/core` | Entidades y motor central |
| `@mmf/requirements` | Gestión y evolución de requisitos |
| `@mmf/use-cases` | Generación de casos de uso |
| `@mmf/traceability` | Grafo de relaciones |
| `@mmf/governance` | Políticas y reglas |
| `@mmf/validation` | Validación automatizada |
| `@mmf/skills` | Gestión y generación de skills |
| `@mmf/analyzers` | Análisis estático de código |
| `@mmf/ai` | Adaptadores de IA |
| `@mmf/cli` | Interfaz de línea de comandos |
| `@mmf/mcp` | Integración con agentes mediante MCP |
| `@mmf/dashboard` | Interfaz gráfica de administración |
| `@mmf/adapters-dotnet` | Integración con .NET |
| `@mmf/adapters-angular` | Integración con Angular |

PostgreSQL, bases de datos de grafos y Kubernetes se considerarían en fases posteriores. La ejecución inicial debería ser local y no depender de infraestructura compleja. Git permitirá versionar las especificaciones y el código.

### 11.1 CLI propuesta

```bash
mmf init
mmf discover
mmf module create authentication
mmf requirements generate authentication
mmf usecases generate authentication
mmf impact analyze authentication
mmf skills generate authentication
mmf drift detect
mmf validate
mmf docs generate
mmf health
```

Estos comandos son ejemplos de diseño y todavía no existen como implementación confirmada.

## 12. Roadmap

| Fase | Alcance |
|---|---|
| 0 — Especificación | Estándar, principios, entidades, contratos y reglas fundamentales |
| 1 — Core | CLI, módulos, requisitos, casos de uso, políticas y validación de esquemas |
| 2 — Inteligencia artificial | Generación de requisitos, casos de uso, skills y propuestas de implementación |
| 3 — Trazabilidad y gobernanza | Impacto, inconsistencias, control de cambios y evidencias |
| 4 — Ingeniería inversa | Incorporación y reconstrucción de especificaciones de proyectos existentes |
| 5 — Integración con agentes | MCP, GitHub Actions, Copilot, Cursor, Codex y otros agentes |
| 6 — Plataforma empresarial | Dashboard, proyectos, roles, auditoría centralizada y políticas organizacionales |

La fase 1 debería incluir controles básicos de gobernanza para que las fases posteriores no dependan de restricciones exclusivamente declarativas.

## 13. Tres productos complementarios

| Producto | Propósito |
|---|---|
| Mini Modules Specification | Estándar abierto de representación y gobernanza de módulos |
| Mini Modules Framework | Implementación del estándar y motores de automatización y validación |
| Mini Modules Studio | Plataforma visual para administrar proyectos, requisitos, cambios, agentes y auditorías |

La especificación y el framework podrían distribuirse como open source en GitHub, mientras Studio ofrecería funcionalidades empresariales comerciales. La licencia, el modelo de negocio y el alcance comercial quedan pendientes de definición.

## 14. Autogobernanza del framework (Dogfooding)

Mini Modules debe desarrollarse siguiendo progresivamente sus propios principios desde el primer día:

- Requisitos y casos de uso por componente.
- Análisis de impacto para cada cambio.
- Contratos y pruebas por módulo.
- Decisiones arquitectónicas registradas.
- Permisos definidos para cada agente.

Antes de disponer de los motores automatizados, estos controles se aplicarán mediante procedimientos manuales, Git y CI básica. El propio framework será su primer caso de estudio.

## 15. Especificaciones fundacionales propuestas

| Documento | Contenido |
|---|---|
| MMF-000 | Manifiesto y visión del framework |
| MMF-001 | Principios fundamentales |
| MMF-002 | Modelo conceptual de entidades |
| MMF-003 | Especificación de un Mini Module |
| MMF-004 | Ciclo de vida de los requisitos vivos |
| MMF-005 | Generación y gestión de casos de uso |
| MMF-006 | Modelo de trazabilidad |
| MMF-007 | Gobernanza y políticas |
| MMF-008 | Arquitectura y sistema de skills |
| MMF-009 | Ciclo de vida de las solicitudes de cambio |
| MMF-010 | Arquitectura técnica y alcance del MVP |

Siguiente paso propuesto: elaborar MMF-000 y MMF-001 tras aprobar esta visión general.

## 16. Diferenciación conceptual

| Skills tradicionales | Mini Modules |
|---|---|
| Instrucciones para la IA | Instrucciones y restricciones verificables |
| Orientación de la generación | Generación gobernada |
| Validación dependiente del flujo adoptado | Validación obligatoria según políticas |
| Contexto de programación | Contratos y trazabilidad de arquitectura |
| Dependencia del agente | Motor de supervisión independiente |
| Reglas mediante prompts | Reglas aplicables programáticamente |

Esta comparación describe el enfoque propuesto, no una evaluación exhaustiva de productos existentes. Queda pendiente investigar herramientas, estándares y frameworks actuales para identificar componentes reutilizables y diferenciar la aportación de MMF.

## 17. Checklist de revisión y aprobación

- [ ] Aprobar visión y alcance general del framework.
- [ ] Aprobar requisitos vivos y reconciliación bidireccional.
- [ ] Aprobar generación automática de casos de uso y pruebas.
- [ ] Aprobar el principio de que el código no modifica unilateralmente requisitos aprobados.
- [ ] Aprobar trazabilidad y análisis de impacto.
- [ ] Aprobar soporte para proyectos nuevos y legacy.
- [ ] Aprobar separación de responsabilidades entre skills.
- [ ] Aprobar el concepto y estructura de Mini Module.
- [ ] Aprobar controles obligatorios del motor de gobernanza.
- [ ] Revisar métricas, pesos y umbrales del MHS.
- [ ] Confirmar stack inicial y alcance del MVP.
- [ ] Revisar roadmap y priorización.
- [ ] Confirmar estrategia de estándar abierto, framework y Studio.
- [ ] Aprobar elaboración de MMF-000 y MMF-001.

## 18. Decisiones abiertas y limitaciones

- Definir granularidad e identidad estable de los módulos y símbolos de código.
- Definir fuentes de verdad, permisos, aprobaciones y manejo de excepciones.
- Especificar esquemas, estados, versionado y reglas de compatibilidad.
- Diseñar mecanismos de enforcement y protección de políticas frente a agentes con permisos de escritura.
- Determinar cómo validar las inferencias de IA y controlar falsos positivos y negativos.
- Definir adaptadores, proveedores de IA, licencias y compatibilidad con estándares existentes.
- Realizar investigación comparativa antes de afirmar originalidad o ventajas frente a otras soluciones.

Los ejemplos de autenticación, reportes, diagramas y comandos son ilustrativos. Se añadieron estados candidatos de requisitos, un flujo explícito de reconciliación, aclaraciones sobre mecanismos de control y una checklist para facilitar la revisión; estas ampliaciones también están sujetas a aprobación. No se ha implementado ni probado el framework como parte de este documento.

---

**Fin del borrador v0.1.0 — pendiente de confirmación.**
