# PRD: Phase 3 — Queue and Scheduling

## Metadata

- Status: Ready for implementation planning handoff
- Phase: 3
- Scope: Queue creation, schedule timing, and pre-run queue controls
- Requirements: `QUE-01`, `QUE-02`, `QUE-03`, `QUE-04`
- Depends on: Phase 2 draft composer
- Does not include: Playwright execution, attempt history, retries, or analytics/history views
- Material guidance: `AGENTS.md`, `AGENTS.bright-builds.md`, `standards-overrides.md`, Bright Builds architecture/code-shape/verification/testing/TypeScript-JavaScript standards

## Objective

Turn unpublished drafts into durable queue records that can run immediately or later, while giving the operator explicit pause and cancel control over queued destinations before the automation runner exists.

## Why Phase 3 exists now

Phase 2 gives Broadcast a stable draft-and-destination surface. The next missing layer is durable timing: when should each selected destination become eligible for execution? Queue semantics must land before Phase 4 so the runner claims explicit scheduling records instead of inventing its own state model.

## User outcome

The operator can:

1. queue a draft immediately
2. schedule a draft for a future local date/time
3. view queued destinations and see whether they are due, scheduled, paused, or canceled
4. pause, resume, or cancel queued destinations before execution begins

## Explicit non-goals

This phase must not:

- run browser automations
- create attempt rows or success/failure history
- implement selective retries
- add multi-user approvals or conflict resolution

## Product constraints carried forward

- Keep queue state separate from draft content and future attempt history.
- Prefer deterministic local scheduling over background magic; due eligibility should be derivable from stored timestamps.
- Keep account-level queue units explicit so later runner locking can claim work by linked account safely.
- Once a draft is queued, do not keep it freely editable in a way that would mutate pending execution content implicitly.

## Functional requirements in this phase

### `QUE-01` — Immediate queueing

The operator can turn an active draft into queued destinations that become eligible immediately.

### `QUE-02` — Future scheduling

The operator can schedule a draft using a local `datetime-local` input. The stored schedule must be precise enough that due eligibility is deterministic.

### `QUE-03` — Pause or cancel before dispatch begins

Each queued destination can be paused or canceled individually before the runner claims it.

### `QUE-04` — Due selection groundwork

The system must represent queued destinations so later code can tell whether a destination is:

- pending but not yet due
- due and eligible for execution
- paused
- canceled

## Proposed domain shape

### Queue table

Add `post_queue_destinations` with one row per queued draft/account destination:

- `id`
- `draft_id`
- `linked_account_id`
- `scheduled_for`
- `status` (`pending` | `paused` | `canceled`)
- `paused_at`
- `canceled_at`
- `created_at`
- `updated_at`

### Draft status behavior

Queued drafts should move from `active` to `queued` so the operator cannot continue editing them as if queue timing did not exist.

## Table-shape rationale

- Queue units stay separate from draft selection rows.
- `scheduled_for` lives on each queued destination row so due eligibility is direct and deterministic.
- Individual destination status supports per-account pause/cancel controls.
- Runner and attempt concerns remain absent until Phase 4.

## Proposed code shape

Extend the existing `posts` module family.

### Suggested additions

- extend `src/lib/posts/forms.ts` with queue and queue-status parsers
- add pure queue timing/state helpers in `src/lib/posts/queue.ts`
- extend `src/lib/posts/server.ts` with queue create + pause/resume/cancel actions and queue read models
- extend workspace UI with queued-draft presentation and queue controls

## UX expectations

- Active drafts expose both **Queue now** and **Schedule draft** actions.
- Scheduled queueing uses a local `datetime-local` input.
- Queued drafts move into a dedicated queue section.
- The queue section shows per-destination readiness (`due`, `scheduled`, `paused`, `canceled`) plus pause/resume/cancel controls.
- The UI should make it obvious that queued drafts are now locked for execution rather than still being ordinary editable drafts.

## Acceptance criteria

1. The operator can queue an active draft immediately.
2. The operator can schedule an active draft for a future local date/time.
3. Queued drafts leave the active-draft list and appear in a queued section.
4. Each queued destination shows a deterministic readiness state.
5. The operator can pause or cancel pending queued destinations.
6. The operator can resume paused destinations.
7. Queue data is represented separately from draft content and future attempt history.

## Execution slices

### Slice 1 — Queue schema + pure timing logic

- add `post_queue_destinations`
- add schedule parsing and due-readiness helpers
- add parser/unit tests for queue intent and queue state transitions

### Slice 2 — Queue server actions + read models

- create queue rows from active drafts
- lock queued drafts by setting draft status to `queued`
- expose queued-destination pause/resume/cancel actions
- return queued drafts and due counts from the workspace query

### Slice 3 — Queue UI controls

- add queue controls to active draft cards
- add queued-draft section with per-destination controls
- keep feedback messages clear for schedule/pause/resume/cancel flows

## Risks and mitigations

| Risk                                                    | Why it matters                                            | Mitigation                                                                |
| ------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Editing queued drafts mutates pending execution content | Breaks operator expectations and later runner determinism | Move queued drafts out of the active-editing state                        |
| Queue state collapses with attempt history later        | Makes retries and auditability harder                     | Keep queue rows limited to timing/control concerns only                   |
| Past/invalid scheduled times sneak through              | Due logic becomes ambiguous                               | Validate scheduled times and require future values for scheduled queueing |
| Queue controls operate at whole-draft level only        | Operator cannot stop one destination safely               | Store one queued row per draft/account destination                        |

## Handoff note

This PRD is the approved planning surface for the next implementation lane. Phase 3 execution should pair against `.omx/plans/test-spec-phase-3-queue-and-scheduling.md` and should stop before runner/attempt logic.
