# Broadcast roadmap

This file is the authoritative sequencing document for Broadcast after the OMX planning migration.

## Roadmap posture

OMX keeps the existing five-phase arc because it already matches Broadcast's delivery risks:

1. establish safe account and state foundations
2. add authoring and target selection
3. add durable queue semantics
4. add the automation runner and retry model
5. turn attempt data into history and operator diagnostics

This migration does **not** rebucket future work. Any later roadmap normalization should be a separate OMX planning decision.

## Current reality

- Current shipped phase: **Phase 2 — Draft Composer**
- Current next planning target: **Phase 3 — Queue and Scheduling**
- Current code surface is still Phase-1-shaped; post, queue, dispatch, and history modules do not exist yet.

## Active roadmap

### Phase 1 — Linked Account Workspace

**Status:** Complete (2026-04-12)

**Delivered:**

- SolidStart workspace shell and operator UI
- SQLite + Drizzle linked-account schema
- linked-account CRUD, enable/disable, archive, and readiness checks
- visible provenance metadata in the operator workspace

**Completion evidence:**

- `src/lib/accounts/forms.test.ts`
- `src/lib/accounts/readiness.test.ts`
- Phase 1 route/components under `src/routes/index.tsx` and `src/components/*`

### Phase 2 — Draft Composer

**Status:** Complete (2026-04-12)

**Goal:** Let the operator create and manage unpublished text drafts while selecting one or more enabled linked accounts as destinations.

**Requirements:** `POST-01` to `POST-04`

**Active planning pair:**

- `.omx/plans/prd-phase-2-draft-composer.md`
- `.omx/plans/test-spec-phase-2-draft-composer.md`

**Exit criteria:**

- draft records support internal title plus body content
- unpublished drafts can be edited, archived, or deleted safely
- destination targeting pulls only from enabled linked accounts
- the operator can review a draft summary before queueing exists

**Completion evidence:**

- `src/lib/posts/forms.ts`
- `src/lib/posts/forms.test.ts`
- `src/lib/posts/queue.ts` is not required for Phase 2 and remains Phase 3 work
- `src/lib/posts/server.ts` and `src/lib/posts/api.ts`
- draft composer UI under `src/components/post-draft-*.tsx` and `src/routes/index.tsx`

### Phase 3 — Queue and Scheduling

**Status:** Pending

**Goal:** Introduce durable queue records so drafts can run now or later, and let operators pause or cancel work before execution starts.

**Requirements:** `QUE-01` to `QUE-04`

**Active planning pair:**

- `.omx/plans/prd-phase-3-queue-and-scheduling.md`
- `.omx/plans/test-spec-phase-3-queue-and-scheduling.md`

**Exit criteria:**

- immediate and scheduled queue creation exists
- due-ness is derived deterministically from stored local timestamps
- operators can pause or cancel pending destinations before runner claim
- queue read models make pending, paused, canceled, and due states obvious

**Likely execution slices for the future PRD:**

- queue schema and state transitions
- operator queue controls and scheduling inputs
- due-job selection plus account-lock groundwork

### Phase 4 — Broadcast Runner

**Status:** Pending

**Goal:** Execute due queued destinations through Playwright adapters with explicit attempt lifecycles, evidence capture, and selective retries.

**Requirements:** `DISP-01` to `DISP-04`

**Exit criteria:**

- due work can be claimed and locked per account
- the first platform adapter can publish a text post using stored auth state
- attempt rows capture status, failure taxonomy, and evidence references
- retries can target only failed/error destinations

**Likely execution slices for the future PRD:**

- orchestration and account locking
- platform adapter contract and shared Playwright utilities
- attempt recording, evidence capture, and retry controls

### Phase 5 — History and Operations

**Status:** Pending

**Goal:** Turn dispatch data into an operator-friendly history surface with filtering and diagnostics strong enough to guide retry decisions.

**Requirements:** `HIST-01` to `HIST-02`

**Exit criteria:**

- operators can browse historical posts and per-destination outcomes
- filters support platform, account, status, and date range
- failure details and evidence references are easy to inspect from the UI

**Likely execution slices for the future PRD:**

- history queries and summary views
- diagnostics/evidence presentation and final workflow polish

## Sequencing rules

- Phases still execute in numeric order unless a later OMX decision explicitly inserts a dependency-safe subphase.
- Each future phase should get its own PRD and test/verification spec before implementation starts.
- Status changes should be reflected here and in `requirements-broadcast.md` together.
