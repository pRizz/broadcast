<!-- bright-builds-rules-managed:begin -->

# Bright Builds Rules

`AGENTS.md` is the entrypoint for repo-local instructions, not the complete Bright Builds Rules specification.

This managed block is owned upstream by `bright-builds-rules`. If this block needs a fix, open an upstream PR or issue instead of editing the managed text in a downstream repo. Keep downstream-specific instructions outside this managed block.

Before plan, review, implementation, or audit work:

1. Read the repo-local instructions in `AGENTS.md`, including any `## Repo-Local Guidance` section and any instructions outside this managed block.
1. Read `AGENTS.bright-builds.md`.
1. Read `standards-overrides.md` when present.
1. Read the pinned canonical standards pages relevant to the task.
1. If you have not done that yet, stop and load those sources before continuing.

Use this routing map when deciding what to load next:

- For repo-specific commands, prerequisites, generated-file ownership, CI-only suites, or recurring workflow facts, use the local `AGENTS.md`, especially `## Repo-Local Guidance`.
- For the Bright Builds default workflow and high-signal cross-cutting rules used in most tasks, use `AGENTS.bright-builds.md`.
- For deliberate repo-specific exceptions to the Bright Builds defaults, use `standards-overrides.md`.
- To choose the right pinned canonical standards page, start with the Bright Builds entrypoint `standards/index.md`.
- For business-logic structure, domain modeling, and functional-core versus imperative-shell decisions, use the canonical page `standards/core/architecture.md`.
- For control flow, naming, function/file size, and readability rules, use the canonical page `standards/core/code-shape.md`.
- For sync, bootstrap, and pre-commit verification rules, use the canonical page `standards/core/verification.md`.
- For unit-test expectations, use the canonical page `standards/core/testing.md`.
- For Rust or TypeScript/JavaScript-specific rules, use the matching canonical page under `standards/languages/`.
- Keep recurring repo-specific workflow facts, commands, and links in a `## Repo-Local Guidance` section elsewhere in this file.
- Record deliberate repo-specific exceptions and override decisions in `standards-overrides.md`.
- If instructions elsewhere in `AGENTS.md` conflict with `AGENTS.bright-builds.md`, follow the repo-local instructions and treat them as an explicit local exception.

<!-- bright-builds-rules-managed:end -->

<!-- GSD:project-start source:PROJECT.md -->
## Project

**Broadcast**

Broadcast is a local-first, private SolidStart web app for composing one social post, selecting multiple linked social accounts, and dispatching that post across those destinations from a single operator workspace. Instead of relying on official platform APIs, it uses authenticated Playwright-driven browser automations to perform posting actions in the target platforms' web UIs while keeping a durable record of every attempt and outcome.

**Core Value:** Compose once, broadcast reliably, and always know exactly what happened on each destination.

### Constraints

- **Tech stack**: SolidStart with TypeScript — the user explicitly wants a SolidJS website with a server-capable local app shell.
- **Persistence**: SQLite — lightweight, local, and sufficient for queue, history, and linked-account state.
- **Integration model**: Playwright browser automation instead of official APIs — platform actions must be driven through authenticated web UIs.
- **Deployment**: Local/private only for v1 — optimize for a single trusted operator rather than public internet hardening or multi-tenant auth.
- **Reliability**: Per-destination auditability is mandatory — every post target needs an explicit state, outcome, and failure reason.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `@solidjs/start` | `1.3.2` | Full-stack Solid app shell | Gives the project a Solid-native web UI plus server routes/actions in one codebase without adding a separate backend framework. |
| `solid-js` | `1.9.12` | Reactive UI runtime | Matches the requested SolidJS frontend and keeps the client small for an operator-focused dashboard. |
| `drizzle-orm` | `0.45.2` | Typed relational data access | Fits a relational queue/history model well and keeps SQLite schema, queries, and migrations explicit. |
| `better-sqlite3` | `12.8.0` | Local SQLite driver | Best fit for a single-process local/private deployment where synchronous local file access is acceptable and simple. |
| `playwright` | `1.59.1` | Browser automation runtime | Purpose-built for the platform-UI automation strategy, including persistent auth state, tracing, screenshots, and deterministic selectors. |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `drizzle-kit` | `0.31.10` | Schema migrations and introspection | Use for all SQLite schema changes so queue/history state stays reproducible. |
| `zod` | `3.x` | Input validation at app boundaries | Use for form payloads, dispatch commands, and platform adapter config parsing. |
| `date-fns` | `4.x` | Scheduling and local date/time formatting | Use for queue scheduling, operator-friendly timestamps, and history filters. |
| `@tanstack/solid-query` | `5.x` | Client cache and mutation state | Use if the dashboard grows enough that optimistic queue/history refreshes become awkward with only route reloads. |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| `vitest` | Unit/integration testing | Best for domain logic, scheduling rules, and adapter-state transitions. |
| `eslint` | Static analysis | Keep adapter boundaries and domain modules honest as the codebase grows. |
| `prettier` | Formatting | Useful because the repo will mix Markdown planning docs and TypeScript. |
| `pnpm` | Package management | Preferred because this is a new TS/JS project with no existing lockfile. |
## Installation
# Core
# Supporting
# Dev dependencies
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| `@solidjs/start` | Next.js / Remix | Use an alternative only if the project later needs a larger ecosystem, hosted edge deployment, or a team already standardized on React. |
| `better-sqlite3` | `@libsql/client` | Prefer libSQL/Turso if the app later needs remote sync, hosted DB access, or stronger ALTER support across machines. |
| `playwright` | Puppeteer / Selenium | Use an alternative only if a platform requires a browser target Playwright cannot support; otherwise Playwright is the cleaner default for scripted UI posting. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Selenium/WebDriver as the default automation layer | Heavier setup, weaker local developer ergonomics, and less aligned with modern storage-state workflows | `playwright` |
| Remote-first Postgres infrastructure in v1 | Adds operational burden without helping a single-operator local/private deployment | SQLite via `better-sqlite3` |
| Storing platform automation logic as raw strings in the database | Makes scripts untestable, brittle, and hard to review when UIs drift | Repo-owned TypeScript platform adapters |
## Stack Patterns by Variant
- Keep `better-sqlite3`
- Run queue execution in-process
- Store browser auth state and evidence on local disk
- Swap SQLite driver strategy toward `@libsql/client` or another remotely accessible database
- Move dispatch execution into an isolated worker process
- Introduce explicit secret storage for browser/session material
## Version Compatibility
| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `@solidjs/start@1.3.2` | `solid-js@1.9.12` | SolidStart is the framework layer for the Solid runtime. |
| `drizzle-orm@0.45.2` | `better-sqlite3@12.8.0` | Drizzle documents native support for `better-sqlite3` SQLite connections. |
| `playwright@1.59.1` | Playwright-managed browser binaries from the same release | Keep Playwright package and installed browsers on the same release line to avoid runner drift. |
## Sources
- [SolidStart docs](https://docs.solidjs.com/solid-start) — framework entrypoint and app-shell capabilities
- [Drizzle SQLite docs](https://orm.drizzle.team/docs/get-started-sqlite) — verified SQLite driver support and `better-sqlite3` integration
- [Playwright auth docs](https://playwright.dev/docs/auth) — verified authentication/state-storage support for browser automation
- npm registry metadata queried on 2026-04-11 — verified package versions for `@solidjs/start`, `solid-js`, `drizzle-orm`, `drizzle-kit`, `better-sqlite3`, and `playwright`
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, or `.github/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
