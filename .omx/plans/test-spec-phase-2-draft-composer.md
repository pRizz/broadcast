# Test spec: Phase 2 — Draft Composer

## Metadata

- Phase: 2
- Paired PRD: `.omx/plans/prd-phase-2-draft-composer.md`
- Verification goal: prove Phase 2 delivers draft CRUD and destination targeting without leaking into queue or runner behavior
- Repo verification entrypoint: `pnpm run check`

## Verification strategy

Phase 2 should use a layered verification approach:

1. **unit tests** for form parsing and draft-selection rules
2. **integration-style server tests** for draft lifecycle and destination persistence where practical
3. **build/type verification** to prove the SolidStart route and actions remain coherent
4. **manual operator pass** for the main compose/edit/archive/delete workflow in the browser

## Required automated coverage

### A. Parser and validation tests

Add focused unit tests for `src/lib/posts/forms.ts` covering at least:

1. accepts a valid draft create payload with title, body, and multiple destinations
2. rejects missing title
3. rejects missing body
4. rejects an empty destination set
5. rejects duplicate destination IDs after normalization
6. rejects destination IDs that are not positive integers
7. parses archive/delete form payloads correctly

### B. Domain/server behavior tests

Add tests for draft lifecycle behavior covering at least:

1. creating a draft stores the draft plus selected destination rows
2. updating a draft replaces its selected destination set safely
3. archiving a draft removes it from the active-draft workspace but preserves the row
4. deleting a never-queued draft removes the draft and its draft-destination rows
5. destination option queries exclude disabled linked accounts
6. destination option queries exclude archived linked accounts

If direct DB-backed tests are too heavy for the first implementation pass, keep the domain logic isolated enough that selection replacement and lifecycle rules are still unit-tested.

## Required manual checks

Before claiming Phase 2 complete, manually verify in the running app:

1. create a draft with two enabled destinations
2. edit the draft title/body and remove one destination
3. archive a draft and confirm it leaves the active list
4. delete a draft that has never been queued
5. confirm disabled accounts do not appear as destination options
6. confirm flash/feedback messages remain legible and route reloads behave correctly

## Required command checks

At minimum, Phase 2 completion must include:

- `pnpm exec prettier --check <changed-files>` or equivalent targeted format verification
- `pnpm run typecheck`
- `pnpm run test`
- `pnpm run build`

Run `pnpm run check` when repo-wide formatting debt is either resolved or explicitly known to be pre-existing. As of 2026-04-12, full `pnpm run check` is blocked by unrelated pre-existing formatting warnings elsewhere in the repo.

## Acceptance matrix

| Requirement                                      | Proof expected                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------- |
| `POST-01` create a text draft                    | automated parser coverage + manual create flow                   |
| `POST-02` edit an unpublished draft              | automated update behavior coverage + manual edit flow            |
| `POST-03` archive or delete an unpublished draft | automated archive/delete coverage + manual archive/delete flow   |
| `POST-04` select enabled linked accounts         | automated destination-filter coverage + manual multi-select flow |

## Failure conditions

Phase 2 is **not** complete if any of the following are true:

- drafts can be created without destinations
- disabled or archived accounts still appear as selectable destinations
- deleting a draft leaves orphaned draft-destination records
- queue/scheduling concepts are introduced into the Phase 2 UI or schema without explicit planning updates
- the new draft logic is untested apart from broad end-to-end clicking

## Out of phase

The following should not be required to pass Phase 2:

- scheduled posting behavior
- queue pause/cancel controls
- Playwright posting execution
- per-destination attempt history
- retry flows

## Suggested test file targets

- `src/lib/posts/forms.test.ts`
- `src/lib/posts/server.test.ts` or another focused draft-domain test surface

Keep the tests arranged around one concern each and prefer Arrange / Act / Assert structure.
