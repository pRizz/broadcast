# PRD: GSD to OMX Planning Migration

## Metadata

- Status: Initial consensus planning draft (RALPLAN-DR short mode)
- Task: Migrate Broadcast from archived GSD `.planning` artifacts to OMX-native planning artifacts
- Scope: Planning migration only; stop before implementation or execution handoff
- Authoritative inputs:
  - `.omx/specs/deep-interview-gsd-to-omx-planning-migration.md`
  - `.omx/context/gsd-to-omx-planning-migration-20260412T163005Z.md`
  - `.planning/PROJECT.md`
  - `.planning/REQUIREMENTS.md`
  - `.planning/ROADMAP.md`
  - `.planning/STATE.md`
  - `.planning/research/SUMMARY.md`
  - `.planning/research/FEATURES.md`
  - `.planning/research/ARCHITECTURE.md`
  - `.planning/research/PITFALLS.md`
  - `.planning/research/STACK.md`
  - `AGENTS.md`
  - `AGENTS.bright-builds.md`
  - `standards-overrides.md`
- Guidance acknowledgement:
  - Materially informed by repo-local `AGENTS.md` workflow and OMX planning constraints
  - Materially informed by `AGENTS.bright-builds.md` planning/verification expectations
  - `standards-overrides.md` exists but does not define a concrete local override yet
  - Canonical Bright Builds standards pages referenced by `AGENTS.bright-builds.md` were not present in this repo checkout, so this draft relies on the local managed guidance plus repo artifacts above

## Requirements Summary

### Objective

Make OMX the new planning source of truth for Broadcast while preserving existing GSD `.planning/` artifacts as clearly marked archival/reference material.

### Existing project reality to preserve

- Broadcast remains a local-first, private SolidStart + TypeScript app with SQLite persistence and Playwright-based posting automation.
- Phase 1 (linked-account workspace) is complete and should remain recognized as completed work.
- Remaining product intent still centers on:
  - draft composition and targeting
  - queue/scheduling semantics
  - Playwright broadcast execution
  - per-destination history and retryability
- Existing v1 requirements should stay intact when still sensible, but OMX may reorganize future work and allow plan-level breaking changes where that improves coherence.

### Planning-task boundaries

- This task is about planning migration, not product implementation.
- The output must be reviewable OMX-native planning artifacts.
- No execution handoff, no feature implementation, and no deletion of `.planning/` during this draft.

## Testable Acceptance Criteria

1. OMX-native planning artifacts are defined clearly enough that they can become Broadcast's new planning source of truth after execution of this migration plan.
2. The plan explicitly preserves `.planning/` as archival/reference material rather than active planning state.
3. The plan accounts for current progress accurately:
   - Phase 1 completed
   - remaining work still covers composer, queue/scheduling, runner, and history/operations
4. The plan defines a concrete archive-marking strategy for `.planning/`.
5. The plan defines the recommended OMX-native artifact set to replace GSD as the active planning surface.
6. The plan allows OMX to reorganize remaining work while preserving the original Broadcast product intent and sensible requirements.
7. The plan stops at reviewable planning artifacts and does not require implementation, execution, or feature delivery.

## RALPLAN-DR Summary

### Principles

1. **Intent over artifact fidelity** — preserve Broadcast's product intent and constraints, not the exact GSD file layout.
2. **Archive, do not erase** — keep `.planning/` available as historical/reference context while making it unmistakably non-authoritative.
3. **One active source of truth** — OMX-native planning artifacts must become the only active planning lane after migration.
4. **Reorganize only when it clarifies** — future work may be re-bucketed only when doing so improves execution clarity without changing the core product.
5. **Plan first, execute later** — this migration ends at review-ready planning outputs, not implementation.

### Decision Drivers

1. Need to retire GSD as the active orchestration/planning system without losing accumulated roadmap context.
2. Need a clean OMX-native plan structure that is easier to review and use for subsequent OMX execution workflows.
3. Need to preserve current project truth (stack, completed Phase 1, remaining scope, local/private constraints) while allowing sane reorganization.

### Viable Options

#### Option A — Lossless OMX mirror of GSD

Create OMX artifacts that mirror `.planning` nearly 1:1, preserving the same phase and plan breakdown.

**Pros**

- Lowest migration ambiguity
- Easy cross-reference from old artifacts to new ones
- Minimal editorial interpretation

**Cons**

- Carries forward GSD-specific structure even when not optimal for OMX
- Misses the explicit user permission to improve the plan shape
- Risks replacing one orchestration system with another without meaningful simplification

#### Option B — Curated OMX-native re-baseline from GSD inputs **(Chosen)**

Use GSD artifacts as source material, but create a new OMX-native roadmap/requirements/plan set that preserves product intent, completed work, and sensible requirements while reorganizing remaining work if that improves clarity.

**Pros**

- Aligns with the user's explicit instruction to let OMX reorganize remaining work
- Produces truly OMX-native planning artifacts instead of a mechanical mirror
- Gives future OMX execution a cleaner source of truth

**Cons**

- Requires judgment during migration
- Increases the need for explicit traceability back to archived `.planning`
- Can introduce plan-level breaking changes that need careful review

#### Option C — Minimal source-of-truth flip with archive notice only

Keep existing GSD plan files mostly as-is, add OMX wrapper docs that point at them, and defer real planning normalization.

**Pros**

- Fastest path to declaring OMX the active system
- Lowest immediate writing effort

**Cons**

- Leaves GSD artifacts effectively authoritative in practice
- Creates dual-source confusion
- Fails the goal of producing a real OMX-native planning system

### Option invalidation rationale

Option C is not viable because it does not genuinely retire GSD as the active planning surface. Option A is viable but inferior because it preserves tool-shaped structure instead of optimizing for OMX-native planning clarity.

## Recommended OMX-Native Artifact Set After Migration

The migration should create or update the following active planning artifacts under `.omx/`:

### Source-of-truth planning artifacts

- `.omx/plans/project-broadcast.md`
  - project intent, core value, active scope, non-goals, constraints, key decisions
- `.omx/plans/requirements-broadcast.md`
  - active requirements catalog, status, deferred requirements, traceability
- `.omx/plans/roadmap-broadcast.md`
  - OMX-native roadmap of completed and future phases/workstreams
- `.omx/plans/prd-current-phase.md`
  - current next-phase execution brief once the user approves proceeding later
- `.omx/plans/test-spec-current-phase.md`
  - verification/acceptance spec paired with the execution PRD
- `.omx/plans/archive-map-gsd-to-omx.md`
  - traceability map from archived GSD artifacts to OMX-native replacements

### Archive markers / transition artifacts

- `.planning/README.md`
  - explicit notice that `.planning/` is archived/reference-only and no longer the active planning source
- `.planning/ARCHIVE-STATUS.md`
  - transition summary, migration date, and pointer to the active OMX source-of-truth docs
- Optional note in root `README.md` or `AGENTS.md`
  - short repo-level pointer that planning now lives under `.omx/plans/`

### Optional supporting artifacts

- `.omx/context/gsd-archive-baseline-<timestamp>.md`
  - snapshot of what was preserved from GSD at migration time
- `.omx/specs/omx-planning-governance.md`
  - brief rules for what artifacts are authoritative vs archival

## Proposed Future OMX-Native Plan Shape

The migration execution should evaluate whether to keep the current 5-phase model or rebucket the remaining work into a clearer OMX-native structure.

Default recommendation for the first OMX-native pass:

- Preserve **completed work** as Phase/Workstream 1: Linked Account Workspace (complete)
- Reframe the remaining roadmap as either:
  - **Option 1:** keep the existing 4 remaining phases with clearer OMX-native documentation, or
  - **Option 2:** rebucket into 3 OMX-native workstreams:
    1. Authoring and targeting
    2. Queueing and execution engine
    3. History, retries, and operator diagnostics

Planning preference: start from the existing five-phase understanding but allow the migration step to consolidate Phases 4 and 5 if OMX judges that runner/history verification should be planned together. This remains a planning decision for migration execution, not a decision finalized by this draft.

## Implementation Steps (for the future migration execution)

1. **Inventory and lock planning inputs**
   - Read and summarize current source artifacts:
     - `.planning/PROJECT.md`
     - `.planning/REQUIREMENTS.md`
     - `.planning/ROADMAP.md`
     - `.planning/STATE.md`
     - `.planning/research/*.md`
     - `.omx/specs/deep-interview-gsd-to-omx-planning-migration.md`
   - Record what is authoritative product truth vs what is merely GSD process metadata.

2. **Define the OMX planning contract**
   - Create the active OMX source-of-truth artifact set under `.omx/plans/`.
   - Establish which files own:
     - project intent
     - requirements
     - roadmap
     - current-phase PRD/test spec
     - archive traceability
   - Keep naming and ownership explicit to avoid dual-source ambiguity.

3. **Translate project-level truth from GSD into OMX-native docs**
   - Produce `.omx/plans/project-broadcast.md`
   - Produce `.omx/plans/requirements-broadcast.md`
   - Produce `.omx/plans/roadmap-broadcast.md`
   - Carry forward completed Phase 1 and remaining product scope.
   - Preserve local/private, SQLite, and Playwright constraints.

4. **Create archive markers and traceability**
   - Add `.planning/README.md` and/or `.planning/ARCHIVE-STATUS.md`
   - Add `.omx/plans/archive-map-gsd-to-omx.md`
   - Explicitly map prior GSD artifacts to their OMX successors.
   - Make clear that `.planning/` is for reference only.

5. **Normalize next-step OMX planning readiness**
   - Identify the next active OMX planning target after migration review.
   - Recommend, but do not yet execute, the first current-phase PRD/test-spec pair.
   - Ensure the output stops before `$ralph`, `$team`, or feature execution.

6. **Review and verify the migration outputs**
   - Check for contradictions between GSD and OMX docs.
   - Check that only one planning surface is authoritative.
   - Confirm no implementation tasks or code changes are smuggled into the migration.

## Risks and Mitigations

| Risk                                               | Why it matters                                                              | Mitigation                                                                                                                                   |
| -------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Dual source of truth persists                      | Team may continue consulting `.planning/` and `.omx/plans/` interchangeably | Add strong archive markers in `.planning/` and explicit authority statements in `.omx/plans/`                                                |
| Over-reorganization drifts from product intent     | OMX-native re-bucketing could change the project, not just its plan         | Preserve requirements, constraints, and completed Phase 1 as fixed anchors; require explicit traceability for any plan-level breaking change |
| Archived GSD process metadata pollutes OMX docs    | GSD-specific workflow details are not product requirements                  | Separate product truth from GSD execution bookkeeping during translation                                                                     |
| Future execution launches too early                | User explicitly wants review before implementation                          | End migration at reviewable artifacts only; do not create execution handoff commands in the migration deliverable                            |
| Missing traceability reduces trust                 | Review becomes harder if people cannot see what moved where                 | Create `archive-map-gsd-to-omx.md` with one-to-one references from GSD files to OMX-native replacements                                      |
| Existing requirement set contains weak assumptions | A pure copy may preserve avoidable planning debt                            | Keep sensible requirements, but record any rejected or revised requirement grouping as a conscious planning decision                         |

## Verification Steps

1. Confirm the migration plan references all authoritative inputs listed in this task.
2. Confirm the recommended OMX artifact set includes project, requirements, roadmap, and archive-traceability documents.
3. Confirm the archive strategy preserves `.planning/` while marking it reference-only.
4. Confirm the plan explicitly preserves current project facts:
   - SolidStart + TypeScript
   - SQLite + Drizzle
   - Playwright automation
   - local/private single-operator scope
   - Phase 1 complete
5. Confirm the plan allows reorganization of future work without changing the Broadcast core value.
6. Confirm the plan stops before implementation or execution handoff.
7. During execution of the migration later, verify that each new OMX doc points unambiguously to the active source-of-truth lane and that `.planning/` points back to `.omx/plans/`.

## ADR

### Decision

Adopt a **curated OMX-native re-baseline** for Broadcast planning: translate current GSD project truth into a new `.omx/plans/` source-of-truth set, preserve `.planning/` as archival/reference material, and allow measured reorganization of remaining work where it improves planning clarity.

### Drivers

- Need to retire GSD as the active planning/orchestration layer
- Need a single active planning source for future OMX work
- Need to preserve completed work and product intent while allowing clearer future planning

### Alternatives Considered

1. **Lossless mirror of GSD into OMX**
   - Rejected as the default because it carries forward tool-shaped structure instead of optimizing for OMX-native planning.
2. **Minimal wrapper over existing `.planning/` docs**
   - Rejected because it fails to create a real new source of truth and keeps dual authority in practice.

### Why Chosen

This option best matches the user's clarified intent: preserve the spirit and sensible requirements of Broadcast, keep `.planning/` for reference, but let OMX own a cleaner future planning structure.

### Consequences

- Migration will require editorial judgment, not just file copying.
- Review traceability becomes important because not every future phase boundary must remain unchanged.
- Future OMX execution will have a cleaner planning surface once the migration is approved and carried out.

### Follow-ups

- Review this draft with Architect and Critic in the broader consensus loop.
- After approval, execute the migration as a planning-only change.
- Once the user reviews the migrated OMX artifacts, create the first OMX-native current-phase PRD/test spec for the next product phase.

## Out of Scope for This Draft

- Implementing any product feature
- Launching OMX execution modes
- Deleting `.planning/`
- Finalizing the exact future phase rebucketing without review
- Editing source code outside planning/archive-marking artifacts
