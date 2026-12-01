# Mini Modules

**Barandales verificables para software hecho con IA.**
Escribe qué debe hacer el sistema. Deja que cualquier agente de IA lo construya. Mini Modules verifica en CI que el cambio se quedó dentro de sus límites, que cada requisito aprobado está implementado y probado, y que nadie —humano o agente— reescribió la especificación para que coincidiera con el bug.

[English](README.md) · [Especificación](spec/) · [Decisiones](docs/decisions/) · [Ejemplo](examples/auth-service/) · [Revisión de la propuesta v0.1](docs/review-v0.1.es.md)

> **Estado: borrador 0.1.** El formato y las reglas pueden cambiar antes de 1.0.

---

## Por qué

Las instrucciones en un prompt o en `AGENTS.md` le dicen al agente qué hacer. Nada comprueba que lo haya hecho. En la práctica los agentes:

- editan archivos fuera de la tarea,
- borran o debilitan la prueba que falla,
- "corrigen" un requisito para que describa lo que el código hace,
- implementan cosas que nadie aprobó, u omiten las que sí.

Flujos *spec-driven* como [GitHub Spec Kit](https://github.com/github/spec-kit) y [OpenSpec](https://github.com/Fission-AI/OpenSpec) ayudan a acordar la especificación. **Mini Modules verifica que el resultado la respete**: de forma determinista, fuera del agente, como check obligatorio de CI. Úsalo solo o junto con esas herramientas.

## Qué hace

| Comando | Qué verifica |
|---|---|
| `mmf check` | Las specs son válidas; cada requisito **aprobado** tiene código *y* prueba etiquetados con su ID; ningún código referencia requisitos inexistentes o retirados |
| `mmf diff --base main` | El cambio solo toca archivos de algún módulo; no modifica specs aprobadas, contratos ni límites de módulo **junto con código**; no borra pruebas |
| `mmf trace` | Matriz requisito → código → prueba |
| `mmf context <módulo>` | Alcance y requisitos de un módulo, listo para que lo lea un agente |

Sin proveedor de IA, sin API keys, sin servidor. Archivos de texto en tu repo, cualquier lenguaje.

## Inicio rápido

```bash
npx mini-modules init --github
npx mini-modules new module auth --paths "src/auth/**,tests/auth/**"
npx mini-modules new req auth REQ-AUTH-001 "Iniciar sesión con correo y contraseña"
```

Escribe el requisito, pásalo a `status: approved` en un PR revisado, y etiqueta código y pruebas:

```ts
// @req REQ-AUTH-001
export function signIn(email: string, password: string) { … }

test("inicia sesión con credenciales válidas [REQ-AUTH-001]", () => { … });
```

```bash
npx mini-modules check
npx mini-modules diff --base origin/main
```

## Conceptos

- **Módulo:** un *límite de gobernanza* (nombre, responsables, rutas que gobierna). No es un paquete ni un microservicio. No hay que mover código: `module.yaml` puede vivir en `.mmf/modules/`.
- **Requisito:** un archivo Markdown con frontmatter. Legible en un PR y procesable por herramientas.
- **Tag de trazabilidad:** el ID del requisito escrito en el código o en el nombre de la prueba. El enlace vive junto al código, así un refactor no lo rompe en silencio y nunca hay que editar un requisito aprobado para mantenerlo.
- **Inferido no es aprobado:** lo que la IA reconstruye de código legacy lleva `origin: inferred`, y el esquema impide aprobarlo hasta que una persona confirme su origen.

## Convertirlo en un gate real

`mmf` reporta; la configuración del repositorio obliga:

1. Haz del workflow `mmf` un **status check obligatorio** en `main`.
2. Agrega **CODEOWNERS** para `mmf.yaml`, `**/module.yaml`, carpetas de requisitos y `.github/workflows/`.
3. Solo mantenedores pueden poner las etiquetas `mmf:spec-change` / `mmf:test-deletion`, que desbloquean excepciones.

## Con agentes de IA

`mmf init` agrega un bloque de reglas a `AGENTS.md` (lo leen Codex, Cursor, Copilot, Jules, Amp y otros; en Claude Code puedes referenciarlo desde `CLAUDE.md`). El bloque le indica al agente consultar su alcance con `mmf context`, etiquetar lo que implementa, nunca cambiar specs junto con código y correr `mmf check` y `mmf diff` antes de terminar. Si no lo hace, CI lo detecta.

## Contribuir

Issues y PRs bienvenidos en español o inglés. Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

[Apache-2.0](LICENSE)
