# Test spec: Phase 3 — Queue and Scheduling

## Metadata

- Phase: 3
- Paired PRD: `.omx/plans/prd-phase-3-queue-and-scheduling.md`
- Verification goal: prove drafts can become durable queued destinations with deterministic due semantics and pre-run pause/cancel controls
- Repo verification entrypoint: `pnpm run check`

## Verification strategy

Phase 3 should use:

1. unit tests for queue parser + scheduling helpers
2. unit or integration-style tests for queue state transitions and due derivation
3. type/build verification for the extended workspace route
4. manual browser checks for queue now, schedule, pause, resume, and cancel flows

## Required automated coverage

### A. Parser tests

Cover at least:

1. immediate queue requests parse correctly
2. scheduled queue requests parse correctly
3. queue destination status updates parse correctly
4. invalid schedule intent is rejected

### B. Pure queue logic tests

Cover at least:

1. immediate queueing resolves `scheduledFor` to the current time
2. scheduled queueing requires a future time
3. pending rows become `due` once `scheduledFor <= now`
4. paused rows stay paused
5. canceled rows stay canceled
6. pause/resume/cancel permissions reject invalid transitions

## Required manual checks

Before claiming Phase 3 complete, manually verify:

1. queue an active draft immediately
2. schedule another draft for a future time
3. confirm queued drafts leave the active draft list
4. pause a queued destination
5. resume a paused destination
6. cancel a queued destination
7. verify the queue section shows readiness states clearly

## Required command checks

At minimum, Phase 3 completion must include:

- targeted `prettier --check` on changed files
- `pnpm run typecheck`
- `pnpm run test`
- `pnpm run build`

Run `pnpm run check` when repo-wide unrelated formatting debt is resolved or explicitly accepted as pre-existing. As of 2026-04-12, repo-wide formatting warnings still block a clean full check.

## Acceptance matrix

| Requirement                                         | Proof expected                                               |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `QUE-01` queue a draft immediately                  | parser coverage + manual queue-now flow                      |
| `QUE-02` schedule a future queue time               | scheduling helper coverage + manual scheduled flow           |
| `QUE-03` pause/cancel before dispatch               | queue transition coverage + manual pause/cancel/resume flows |
| `QUE-04` due rows become eligible deterministically | due-derivation coverage + queue UI readiness states          |

## Failure conditions

Phase 3 is **not** complete if:

- queued drafts remain freely editable as active drafts
- scheduled queueing accepts invalid or past times
- due status is implicit or ambiguous in the workspace
- pause/resume/cancel actions allow unsafe transitions
- queue state is mixed with runner/attempt concepts prematurely

## Out of phase

The following are not required for Phase 3:

- browser posting execution
- attempt rows or failure evidence
- success/error lifecycle outcomes
- retry flows
- history filters and analytics
