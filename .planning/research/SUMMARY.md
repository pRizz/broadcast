# Project Research Summary

**Project:** Broadcast
**Domain:** local-first multi-platform social broadcasting via browser automation
**Researched:** 2026-04-11
**Confidence:** MEDIUM

## Executive Summary

Broadcast fits a narrow but well-defined product shape: a private operator dashboard that drafts once, queues work, and dispatches to multiple social destinations while preserving exact per-destination history. The stack should stay intentionally simple at first: a SolidStart app shell, SQLite via Drizzle, and a Playwright-based adapter layer that handles real browser posting flows rather than official APIs.

The main architectural implication is that this is not "just a CRUD app." It is a CRUD app plus a durable local job system plus brittle third-party browser interactions. The roadmap therefore needs to establish the data model and linked-account conventions early, then add queue semantics, then add the runner, and only after that invest in historical views and polish.

The dominant risks are adapter brittleness, bad retry modeling, and unsafe handling of stored auth state. The safest way to mitigate those is to separate posts, selected destinations, and attempts from the start; keep platform logic behind per-platform adapters; and treat auth/evidence files as explicit local artifacts instead of source files.

## Key Findings

### Recommended Stack

Use SolidStart for the operator UI and server surface, Drizzle plus `better-sqlite3` for local relational persistence, and Playwright for all destination automation. This combination is intentionally optimized for one-machine, one-operator usage without adding infrastructure the product does not need yet.

**Core technologies:**
- `@solidjs/start`: app shell and local server endpoints — fits the requested SolidJS website plus local DB/runner orchestration
- `drizzle-orm` + `better-sqlite3`: typed local persistence — fits queue/history/attempt modeling well
- `playwright`: browser automation runtime — supports persisted auth state, screenshots, and robust UI scripting

### Expected Features

The must-have feature set is tightly centered on reliability rather than breadth.

**Must have (table stakes):**
- Linked account CRUD with readiness checks — users expect explicit control over where posts go
- Draft composer with destination selection — core "compose once" loop
- Queueing and scheduling — required for batch operator workflows
- Per-destination status, retry, and history — essential because failures are partial, not binary

**Should have (competitive):**
- Selective retry against failed destinations only — strong trust builder for automation-heavy flows
- Readiness validation before queue execution — prevents avoidable auth/selectors failures

**Defer (v2+):**
- Rich media uploads
- Direct API integrations
- Multi-user collaboration / hosted mode

### Architecture Approach

Keep the business rules in pure domain modules and isolate SQLite writes plus Playwright calls behind thin adapters. The major components are the operator UI, domain services, persistence layer, dispatch runner, and per-platform adapters, with local filesystem artifacts for auth state and failure evidence.

**Major components:**
1. Operator UI — linked accounts, draft composer, queue, and history
2. Domain services — state transitions for posts, queue jobs, attempts, and retries
3. Dispatch runner — claims due work, locks accounts, runs adapters
4. Platform adapters — X/Facebook/Primal-specific browser interactions
5. Persistence + artifacts — SQLite, auth state, screenshots, logs

### Critical Pitfalls

1. **Brittle selectors** — keep platform adapters isolated and make readiness validation/evidence capture first-class
2. **Collapsed state model** — separate posts, targets, and attempts so retries stay safe
3. **Unsafe auth state storage** — keep browser state in explicit gitignored local paths
4. **Concurrent account runs** — add account-level locking before scaling the runner
5. **Opaque failures** — capture reason taxonomy plus screenshots/log references

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Linked Account Workspace
**Rationale:** The rest of the app depends on stable account definitions, auth-state conventions, and a correct data model.
**Delivers:** App shell, initial schema, linked-account CRUD, readiness checks
**Addresses:** Account management table stakes
**Avoids:** Unsafe auth storage and malformed state models

### Phase 2: Draft Composer
**Rationale:** Once accounts exist, the operator needs the compose-and-target workflow that creates meaningful queued work.
**Delivers:** Draft CRUD and destination selection
**Uses:** SolidStart route/server action patterns
**Implements:** Post and target domain boundaries

### Phase 3: Queue and Scheduling
**Rationale:** The operator needs a durable "when should this run?" layer before the actual runner is added.
**Delivers:** Immediate/scheduled queueing, due-job model, cancel/pause semantics
**Uses:** SQLite-backed queue tables and scheduling logic
**Implements:** Queue orchestration component

### Phase 4: Broadcast Runner
**Rationale:** Browser automation is the highest-risk subsystem and should land only after state boundaries are stable.
**Delivers:** Playwright execution, account locking, attempt records, selective retry
**Uses:** Playwright adapters and local artifact storage
**Implements:** Dispatch runner and platform adapter boundaries

### Phase 5: History and Operations
**Rationale:** After real dispatches exist, the operator needs historical visibility and filtering to trust the tool.
**Delivers:** History views, filters, evidence visibility, operational polish
**Uses:** Summary queries over attempts and posts
**Implements:** Read-optimized monitoring surfaces

### Phase Ordering Rationale

- Linked accounts and schema conventions are prerequisites for everything else.
- Queue semantics should exist before the runner so browser automation does not define the data model by accident.
- History works best as a read model over real attempt data, not as speculative UI ahead of the runner.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4:** Platform adapter details and selector/auth behavior for the first destinations
- **Phase 5:** Evidence retention, filtering ergonomics, and operator workflow polish

Phases with standard patterns (skip research-phase):
- **Phase 1:** Straightforward local CRUD/data-model work
- **Phase 2:** Conventional app form + target-selection patterns
- **Phase 3:** Standard queue semantics for a single-machine scheduler

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Core stack choices were checked against official docs and live package metadata |
| Features | MEDIUM | Strongly aligned with the user brief and common scheduler expectations |
| Architecture | MEDIUM | Good fit for the stated constraints, but platform-specific adapter details still need later validation |
| Pitfalls | MEDIUM | Derived from typical browser-automation failure modes and the chosen local/private deployment shape |

**Overall confidence:** MEDIUM

### Gaps to Address

- First destination adapters still need per-platform planning for selectors, compose flows, and verification strategy
- If the app later needs remote/multi-machine execution, the SQLite + in-process runner assumptions should be revisited

## Sources

### Primary (HIGH confidence)
- [SolidStart docs](https://docs.solidjs.com/solid-start) — framework capabilities
- [Drizzle SQLite docs](https://orm.drizzle.team/docs/get-started-sqlite) — verified SQLite driver patterns
- [Playwright auth docs](https://playwright.dev/docs/auth) — verified auth-state/browser automation approach
- npm registry metadata queried on 2026-04-11 — verified package versions

### Secondary (MEDIUM confidence)
- User brief and inferred operator workflow from this thread
- Common product patterns in multi-platform publishing dashboards

---
*Research completed: 2026-04-11*
*Ready for roadmap: yes*
