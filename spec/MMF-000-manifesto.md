# MMF-000 — Manifesto

AI agents now write a large share of production code. They are fast, tireless and persuasive. They are also capable of changing the wrong file, deleting the inconvenient test, or quietly rewriting the requirement so that the bug becomes the spec.

Prompts and instructions help agents do the right thing. They do not *prove* that the right thing was done. A rule that lives only in a prompt is a suggestion.

**Mini Modules exists to turn the rules a team agrees on into checks a machine enforces**, outside the agent, every time.

We believe:

1. **Intent outranks implementation.** Approved specifications are the reference. Code is judged against them, never the other way around.
2. **Every change has a boundary.** A change belongs to a module, and a module declares what it may touch.
3. **Every requirement leaves a trail.** An approved requirement points to the code that implements it and the test that verifies it, or the gap is visible.
4. **Humans approve, machines verify.** Approval is a reviewed, merged change in version control. Verification is deterministic and repeatable.
5. **Guesses are labelled as guesses.** What an AI infers from code is a candidate until a person confirms it.
6. **Adopt in an afternoon.** No server, no account, no API key. Plain files in your repository and one command in CI.
7. **Work with what exists.** Any language, any agent, any spec workflow. Mini Modules verifies; it does not ask you to switch tools.

Mini Modules is not a code generator, not a project management tool and not a replacement for review. It is the guardrail that makes AI-generated changes reviewable at scale.
