# Architecture Research

**Domain:** local-first multi-platform social broadcasting via browser automation
**Researched:** 2026-04-11
**Confidence:** MEDIUM

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                    SolidStart Operator UI                   │
├─────────────────────────────────────────────────────────────┤
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │ Accounts   │  │ Composer   │  │ History    │             │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘             │
│        │               │               │                    │
├────────┴───────────────┴───────────────┴────────────────────┤
│                 Server Actions / API Handlers               │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Domain Services: accounts, posts, queue, dispatch    │  │
│  └──────────────┬───────────────────────┬────────────────┘  │
│                 │                       │                   │
│       ┌─────────▼─────────┐   ┌────────▼────────┐          │
│       │ SQLite + Drizzle   │   │ Playwright      │          │
│       │ posts/targets/runs │   │ platform adapters│         │
│       └─────────┬─────────┘   └────────┬────────┘          │
│                 │                       │                   │
├─────────────────┴───────────────────────┴───────────────────┤
│   Local disk artifacts: auth state, logs, screenshots      │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Operator UI | Linked-account CRUD, draft authoring, queue/history workflows | SolidStart routes, forms, and server actions |
| Domain services | Enforce business rules for post state, queue transitions, retry safety, and account availability | Pure TypeScript modules with thin DB/browser adapters |
| Persistence layer | Store posts, targets, attempts, account config, and dispatch metadata | Drizzle ORM over SQLite |
| Dispatch runner | Claim due jobs, lock accounts, run platform adapters, and record outcomes | Server-side worker/service invoked in-process initially |
| Platform adapters | Translate generic post intents into platform-specific browser actions | Repo-owned TypeScript Playwright modules per platform |
| Artifact store | Persist browser auth state and failure evidence | Gitignored local directories on disk |

## Recommended Project Structure

```text
src/
├── routes/                # Pages, API handlers, and server actions
├── components/            # Reusable UI components
├── lib/
│   ├── domain/            # Pure post/account/queue state transitions
│   ├── db/                # Drizzle schema, queries, migrations wiring
│   ├── dispatch/          # Queue claiming, locking, retry orchestration
│   ├── platforms/         # Playwright platform adapters and selector helpers
│   ├── server/            # Side-effectful service entrypoints
│   └── validation/        # Zod schemas and boundary parsing
└── styles/                # App-specific styling

playwright/
├── auth/                  # Stored authenticated state per linked account (gitignored)
└── evidence/              # Screenshots/traces/log captures (gitignored)
```

### Structure Rationale

- **`src/lib/domain/`**: keeps post/queue rules testable without browser or DB dependencies.
- **`src/lib/platforms/`**: isolates brittle platform selectors and posting flows away from UI code.
- **`playwright/auth/` and `playwright/evidence/`**: makes sensitive browser state and runtime artifacts explicit and easy to keep out of git.

## Architectural Patterns

### Pattern 1: Functional Core / Imperative Shell

**What:** Keep post state transitions, queue eligibility, retry rules, and account availability as pure logic.
**When to use:** Everywhere business rules are independent from SQLite or the browser.
**Trade-offs:** Slightly more module boundaries up front, much easier testing and safer refactors later.

**Example:**
```typescript
type DispatchStatus = "pending" | "running" | "success" | "error" | "failed";

export function canRetryDestination(status: DispatchStatus): boolean {
  return status === "error" || status === "failed";
}
```

### Pattern 2: Adapter Per Platform

**What:** Define a stable internal contract such as `publishTextPost(account, payload)` and implement one adapter per platform.
**When to use:** For X, Facebook, Primal, and any later browser-driven destination.
**Trade-offs:** More files, but far less cross-platform branching inside the queue runner.

**Example:**
```typescript
export interface PlatformAdapter {
  publishTextPost(input: PublishInput): Promise<PublishResult>;
  validateAccount(input: AccountValidationInput): Promise<AccountValidationResult>;
}
```

### Pattern 3: Durable Job Queue with Account Locks

**What:** Persist queued work in SQLite and ensure only one active automation run can use a linked account at a time.
**When to use:** For every scheduled or immediate dispatch.
**Trade-offs:** Requires explicit locking/state cleanup, but avoids duplicate posts and session collisions.

## Data Flow

### Request Flow

```text
[Operator drafts post]
    ↓
[UI Form] → [Server Action] → [Domain Service] → [SQLite]
    ↓
[Updated UI] ← [DTO/Query] ← [Read model] ← [SQLite]
```

### State Management

```text
[Server state in SQLite]
    ↓
[Route loaders / queries]
    ↓
[Solid components] ←→ [Mutations / forms]
```

### Key Data Flows

1. **Draft-to-queue flow:** Operator creates a draft, selects enabled linked accounts, and creates one queued destination job per target.
2. **Dispatch flow:** Runner claims a due job, loads account auth state, executes the platform adapter, then writes attempt status/evidence.
3. **Retry flow:** Operator reviews a failed destination and creates a new attempt only for that destination while preserving previous attempt history.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single operator / single machine | In-process runner + SQLite is enough |
| Heavy local usage or many scheduled jobs | Move runner to a dedicated process while keeping SQLite as the source of truth |
| Multi-machine or shared team usage | Replace local SQLite strategy with a remote-capable database and introduce explicit secrets/auth management |

### Scaling Priorities

1. **First bottleneck:** Browser concurrency and account-session collisions — fix with per-account locking and bounded worker concurrency.
2. **Second bottleneck:** History queries over attempt logs — fix with better indexes and read-optimized summary queries before changing the whole stack.

## Anti-Patterns

### Anti-Pattern 1: One Big "Post Status"

**What people do:** Store only a single status on the post row.
**Why it's wrong:** A post can succeed on X and fail on Facebook; a single status destroys retryability and auditability.
**Do this instead:** Model post, destination selection, and attempts as separate entities.

### Anti-Pattern 2: Shared Platform Logic with Conditionals Everywhere

**What people do:** Put all platform posting logic in one large runner with `if (platform === "...")`.
**Why it's wrong:** Selector drift, auth flows, and platform-specific rules become impossible to test or change safely.
**Do this instead:** Use dedicated adapter modules per platform behind a stable contract.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| X / Facebook / Primal web apps | Playwright browser automation | Each platform gets its own adapter and selector strategy. |
| Local filesystem | File-based auth/evidence storage | Must stay gitignored and operator-local. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `routes` ↔ `domain` | Function calls with parsed DTOs | Keep parsing at the boundary. |
| `dispatch` ↔ `platforms` | Adapter interface | Prevent platform specifics from leaking into queue orchestration. |
| `domain` ↔ `db` | Repository/query functions | Keep state transitions testable without the DB. |

## Sources

- [SolidStart docs](https://docs.solidjs.com/solid-start)
- [Drizzle SQLite docs](https://orm.drizzle.team/docs/get-started-sqlite)
- [Playwright auth docs](https://playwright.dev/docs/auth)
- User-provided architecture preference: local/private, SQLite-backed, browser-automation-first

---
*Architecture research for: local-first multi-platform social broadcasting via browser automation*
*Researched: 2026-04-11*
