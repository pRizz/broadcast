# PRD: Phase 2 — Draft Composer

## Metadata

- Status: Ready for implementation planning handoff
- Phase: 2
- Scope: Draft creation, unpublished draft lifecycle, and destination targeting
- Requirements: `POST-01`, `POST-02`, `POST-03`, `POST-04`
- Depends on: Phase 1 linked-account workspace
- Does not include: queueing, scheduling, dispatch execution, history views
- Material guidance: `AGENTS.md`, `AGENTS.bright-builds.md`, `standards-overrides.md`, Bright Builds architecture/code-shape/verification/testing/TypeScript-JavaScript standards

## Objective

Give the operator a reliable text-draft workspace where they can create, edit, archive, or delete unpublished drafts and choose one or more enabled linked accounts as destinations before queueing exists.

## Why Phase 2 exists now

Phase 1 already gives Broadcast a trustworthy linked-account workspace, auth-state conventions, and a local persistence foundation. The next missing product surface is the core "compose once" workflow. Without draft creation and destination targeting, the operator still cannot produce the work that later queueing and automation phases will execute.

## User outcome

The operator can:

1. create a text draft with a human-recognizable title/label
2. edit that draft while it is still unpublished
3. archive or permanently delete the unpublished draft safely
4. choose one or more enabled linked accounts as destinations
5. review the current draft and selected destinations from the main workspace

## Explicit non-goals

This phase must not:

- schedule or queue drafts
- run Playwright automations
- create attempt history or retry flows
- support media uploads
- expose archived/disabled accounts as selectable destinations

## Product constraints carried forward

- Keep the app local/private and single-operator.
- Preserve the Phase 1 architectural style: pure parsing and state-shaping logic in testable modules, DB/browser side effects in thin server boundaries.
- Keep destination targeting explicit at the domain level so Phase 3 queueing and Phase 4 retry logic do not have to infer intent from ad hoc form fields later.
- Do not let Phase 2 schema design collapse post, destination, and future attempt concepts into one table.

## Current codebase baseline

The shipped product currently contains:

- a linked-account schema in `drizzle/schema.ts`
- account parsing and validation in `src/lib/accounts/forms.ts`
- account server actions and read models in `src/lib/accounts/server.ts`
- a single operator route in `src/routes/index.tsx`

Phase 2 should extend these patterns rather than introducing a second architectural style.

## Functional requirements in this phase

### POST-01 — Create a text draft

The operator can create a draft with:

- internal title/label
- text body content
- one or more selected enabled linked-account destinations

Creation should fail with a clear validation error when required fields are missing or no enabled destination is selected.

### POST-02 — Edit an unpublished draft

The operator can update title, body, and selected destinations while the draft remains unpublished.

### POST-03 — Archive or delete an unpublished draft

The operator needs two distinct unpublished lifecycle actions:

- **archive** for drafts that should leave the active workspace but remain visible to the operator later
- **delete** for drafts that can be removed entirely because no queueing or history references exist yet

This phase should keep deletion limited to drafts that have never entered queue/history flows.

### POST-04 — Select one or more enabled linked accounts

Destination selection must:

- show only enabled, non-archived linked accounts
- preserve enough structure that later phases can create queued destinations without reinterpreting freeform strings
- make the selected destinations visible in draft summaries

## Proposed domain shape

Phase 2 should introduce draft-focused domain records without pre-building the queue system.

### Recommended tables

1. `post_drafts`
   - `id`
   - `title`
   - `body`
   - `status` (`active` | `archived`)
   - `created_at`
   - `updated_at`
   - optional `archived_at`

2. `post_draft_destinations`
   - `id`
   - `draft_id`
   - `linked_account_id`
   - `created_at`

### Table-shape rationale

- Keep draft content separate from selected accounts.
- Do not add queue or attempt columns yet.
- Keep `linked_account_id` as the destination reference so later phases can fan out queue entries safely.
- Prevent duplicate destination rows per draft/account pair.

## Proposed code shape

Follow the established Phase 1 pattern with a new `posts` module family.

### Suggested files

- `src/lib/posts/forms.ts`
- `src/lib/posts/forms.test.ts`
- `src/lib/posts/types.ts`
- `src/lib/posts/server.ts`
- `src/lib/posts/api.ts`
- route/component updates under `src/routes/index.tsx` and `src/components/`
- schema updates in `drizzle/schema.ts`

### Boundary guidance

- Parse `FormData` into typed inputs in `forms.ts`.
- Keep lifecycle and selection normalization logic testable.
- Let `server.ts` own DB mutations plus route flash behavior.
- Keep UI components mostly declarative and fed by route/query data.

## UX expectations

The Phase 2 workspace should make the Broadcast operator flow obvious:

- a draft creation form with title, body, and destination selection
- a clear active-drafts list
- visible destination badges/counts on each draft card
- obvious unpublished lifecycle actions: save, archive, delete
- feedback messages consistent with Phase 1 flash behavior

The UI does **not** need a new route yet if the existing operator workspace can absorb draft creation cleanly. Reusing the main workspace route is preferred unless the route becomes too crowded.

## Acceptance criteria

1. The operator can create a draft with title, body, and at least one enabled destination.
2. The operator can edit an unpublished draft and see updated draft details in the workspace.
3. The operator can archive an unpublished draft without affecting linked-account data.
4. The operator can delete an unpublished draft that has not yet been queued or executed.
5. Disabled or archived linked accounts cannot be selected as destinations.
6. Draft summaries clearly show which linked accounts are selected.
7. The schema and code shape leave queueing and attempt history for later phases instead of mixing them into Phase 2 records.

## Execution slices

### Slice 1 — Schema and domain inputs

- extend `drizzle/schema.ts` with draft and destination tables
- add destination uniqueness and useful indexes
- add parsing/validation helpers for create/update/archive/delete operations
- add unit tests for parser and selection normalization

### Slice 2 — Server actions and read models

- add post-draft queries/mutations in `src/lib/posts/server.ts`
- expose server `query`/`action` wrappers in `src/lib/posts/api.ts`
- return draft workspace data alongside enabled linked accounts needed for selection

### Slice 3 — Composer UI and summaries

- add a draft create/edit form
- show active drafts with selected destination summaries
- support archive and delete actions in the main operator workspace

## Risks and mitigations

| Risk                                            | Why it matters                                            | Mitigation                                                               |
| ----------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Draft and destination records collapse together | Makes future queueing/retry logic brittle                 | Keep separate draft and draft-destination tables from the start          |
| Destination selection includes unsafe accounts  | Later phases could queue to disabled or archived accounts | Filter destination options to enabled, non-archived linked accounts only |
| Delete semantics become unsafe later            | Queue/history phases will need durable references         | Limit deletion to never-queued drafts and keep that guard explicit       |
| Main route becomes crowded                      | Composer UI could make the workspace harder to scan       | Reuse the route, but keep components small and split by concern          |

## Handoff note

This PRD is the approved planning surface for the next implementation lane. Phase 2 execution should pair against `.omx/plans/test-spec-phase-2-draft-composer.md` and should not absorb queueing or dispatch work opportunistically.
