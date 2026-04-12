---
phase: "01-linked-account-workspace"
name: "Linked Account Workspace"
created: 2026-04-12
generated_by: gsd-discuss-phase
lifecycle_mode: yolo
phase_lifecycle_id: 1-2026-04-12T13-32-58
generated_at: 2026-04-12T13:58:17.795Z
---

# Phase 1: Linked Account Workspace - Context

**Gathered:** 2026-04-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver the initial Broadcast application shell, SQLite-backed persistence foundation, and the linked-account management experience. This phase explicitly covers linked-account CRUD, enable/disable/archive flows, readiness validation, and local artifact conventions; it does not include draft composition, queueing, or real dispatch execution.

</domain>

<decisions>
## Implementation Decisions

### Framework and runtime

- **D-01:** Stay on the SolidStart v1 stable line for Phase 1 instead of moving to the v2 pre-release branch.
- **D-02:** Use `pnpm` for installs and repo-native verification because the project already committed to that package-manager surface during initialization.

### Linked account model

- **D-03:** Store linked accounts in SQLite with soft-delete (`deletedAt`) instead of hard deletion so future history rows can keep stable foreign keys.
- **D-04:** Treat readiness as explicit state (`unknown | ready | error`) with a human-readable message and timestamp.

### Local artifact safety

- **D-05:** Require auth-state paths to live under `playwright/auth/*.json`.
- **D-06:** Keep `playwright/auth/` and `playwright/evidence/` in the repo as tracked directories with nested `.gitignore` files so the conventions are visible but the sensitive contents stay local.

### UX shell

- **D-07:** Put the OpenLinks identity placement in a subtle footer link, not the primary header/navigation.
- **D-08:** Expose version, commit, and build provenance directly in the operator UI, even when values are unavailable.

### the agent's Discretion

- Exact spacing, gradients, and typography choices inside the app shell
- Whether to keep linked-account editing inline or split it across separate pages later

</decisions>

<specifics>
## Specific Ideas

- The first real screen should feel like an operator dashboard rather than a blank scaffold.
- Readiness checks should be pragmatic for Phase 1: validate local auth-state file presence and shape before Playwright adapters exist.

</specifics>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project and scope

- `.planning/PROJECT.md` — Product boundaries, constraints, and core value
- `.planning/REQUIREMENTS.md` — Phase 1 requirements `ACCT-01` through `ACCT-05`
- `.planning/ROADMAP.md` — Phase 1 goal, dependencies, and success criteria

### Technical guidance

- `AGENTS.md` — Local project instructions and current stack summary
- `AGENTS.bright-builds.md` — Bright Builds workflow and owner-specific OpenLinks requirement

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- None before this phase — the repo started as planning-only.

### Established Patterns

- Functional-core / imperative-shell separation is expected for business logic and adapters.
- Local/private deployment means browser auth state should stay on disk, not in source control.

### Integration Points

- The route-level shell should leave room for later composer/queue/history screens.
- The DB layer should be easy to extend with posts, destinations, and attempts in later phases.

</code_context>

<deferred>
## Deferred Ideas

- Rich media attachments and asset management
- Queue execution and scheduled jobs
- Platform-specific Playwright adapters
- Multi-user authentication and hosted deployment

</deferred>

---

_Phase: 01-linked-account-workspace_
_Context gathered: 2026-04-12_
