# Roadmap: Broadcast

## Overview

Broadcast starts as a local/private operator tool: first establish trustworthy linked-account management and a correct relational state model, then build the compose-and-queue loop, then add the Playwright runner, and finally turn the resulting attempt data into a history and operations surface the operator can trust.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Linked Account Workspace** - Create the local app shell, account model, and readiness-focused linked-account CRUD (completed 2026-04-12)
- [ ] **Phase 2: Draft Composer** - Build the text-post authoring flow and destination targeting
- [ ] **Phase 3: Queue and Scheduling** - Add immediate/scheduled queue semantics plus operator controls
- [ ] **Phase 4: Broadcast Runner** - Execute Playwright posting flows with retries, evidence, and account locking
- [ ] **Phase 5: History and Operations** - Surface historical outcomes, filtering, and operator diagnostics

## Phase Details

### Phase 1: Linked Account Workspace
**Goal**: Deliver the initial SolidStart app shell, SQLite-backed schema, and a linked-account management UI that can store account config safely and verify basic posting readiness.
**Depends on**: Nothing (first phase)
**Requirements**: [ACCT-01, ACCT-02, ACCT-03, ACCT-04, ACCT-05]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can create, edit, disable, and remove linked accounts from the web UI.
  2. Linked accounts store platform type, local auth-state reference, and operator metadata without exposing raw sensitive files in source control.
  3. A readiness check reports whether an account appears usable before it enters real queue execution.
**Plans**: 3 plans

Plans:
- [x] 01-01: Scaffold the SolidStart app shell, shared layout, and SQLite/Drizzle foundation
- [x] 01-02: Implement linked-account domain model, schema, and CRUD workflows
- [x] 01-03: Add linked-account readiness checks, local artifact conventions, and operator feedback

### Phase 2: Draft Composer
**Goal**: Deliver the operator workflow for creating text-post drafts, editing them safely, and selecting destination accounts per post.
**Depends on**: Phase 1
**Requirements**: [POST-01, POST-02, POST-03, POST-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can create and edit text-post drafts with an internal label/title.
  2. User can archive or delete unpublished drafts without affecting historical data.
  3. User can target one or more enabled linked accounts from the composer flow.
**Plans**: 3 plans

Plans:
- [ ] 02-01: Implement post draft schema, domain services, and CRUD actions
- [ ] 02-02: Build the text-post composer and destination-selection UI
- [ ] 02-03: Add draft validation, unpublished lifecycle handling, and summary views

### Phase 3: Queue and Scheduling
**Goal**: Introduce the durable queue model so drafts can be sent immediately or later, while operators can pause or cancel pending work before execution starts.
**Depends on**: Phase 2
**Requirements**: [QUE-01, QUE-02, QUE-03, QUE-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can queue posts for immediate dispatch or a scheduled local date/time.
  2. Pending destinations remain pending until due, and due destinations become eligible for execution deterministically.
  3. User can pause or cancel queued destinations before the runner starts them.
**Plans**: 3 plans

Plans:
- [ ] 03-01: Extend the schema and domain logic for queued destinations and scheduling
- [ ] 03-02: Build queue controls for immediate dispatch, scheduling, pause, and cancel
- [ ] 03-03: Add queue read models, due-job selection, and account-lock groundwork

### Phase 4: Broadcast Runner
**Goal**: Deliver the Playwright execution engine that claims due work, posts to target platforms via adapters, records per-destination attempt outcomes, and supports selective retries.
**Depends on**: Phase 3
**Requirements**: [DISP-01, DISP-02, DISP-03, DISP-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. Due queued destinations can be executed through platform-specific Playwright adapters using stored authenticated browser state.
  2. Every destination attempt records its lifecycle and preserves machine-readable failure reasons plus evidence references when available.
  3. Failed or errored destinations can be retried without re-running destinations that already succeeded.
**Plans**: 4 plans

Plans:
- [ ] 04-01: Implement dispatch orchestration, queue claiming, and account-level locking
- [ ] 04-02: Build the first platform adapter contract and shared Playwright utilities
- [ ] 04-03: Add attempt-state recording, failure taxonomy, and evidence capture
- [ ] 04-04: Implement selective retry flows and operator controls around retries

### Phase 5: History and Operations
**Goal**: Turn dispatch data into an operator-friendly history and diagnostics surface that makes outcomes and failures easy to review and act on.
**Depends on**: Phase 4
**Requirements**: [HIST-01, HIST-02]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can browse historical posts with overall status plus per-destination attempt detail.
  2. User can filter results by platform, linked account, status, and date range.
  3. Failure details and evidence references are visible enough to guide retry decisions.
**Plans**: 2 plans

Plans:
- [ ] 05-01: Build history queries, summary views, and filter controls
- [ ] 05-02: Add diagnostics/evidence surfaces and final operator workflow polish

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Linked Account Workspace | 3/3 | Complete    | 2026-04-12 |
| 2. Draft Composer | 0/3 | Not started | - |
| 3. Queue and Scheduling | 0/3 | Not started | - |
| 4. Broadcast Runner | 0/4 | Not started | - |
| 5. History and Operations | 0/2 | Not started | - |
