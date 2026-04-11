# Stack Research

**Domain:** local-first multi-platform social broadcasting via browser automation
**Researched:** 2026-04-11
**Confidence:** MEDIUM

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

```bash
# Core
pnpm add @solidjs/start solid-js drizzle-orm better-sqlite3 playwright

# Supporting
pnpm add zod date-fns

# Dev dependencies
pnpm add -D drizzle-kit @types/better-sqlite3 vitest eslint prettier
pnpm exec playwright install chromium
```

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

**If the app remains single-machine and local-only:**
- Keep `better-sqlite3`
- Run queue execution in-process
- Store browser auth state and evidence on local disk

**If the app later needs remote access or multi-machine workers:**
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

---
*Stack research for: local-first multi-platform social broadcasting via browser automation*
*Researched: 2026-04-11*
