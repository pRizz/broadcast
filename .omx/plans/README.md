# Broadcast planning authority

This directory is the active planning source of truth for Broadcast as of 2026-04-12.

## Authority order

When planning documents disagree, use this precedence order:

1. `README.md` in this directory for planning-governance rules
2. `project-broadcast.md` for product intent, constraints, and architectural guardrails
3. `requirements-broadcast.md` for active requirement scope and requirement status
4. `roadmap-broadcast.md` for sequencing, current phase, and exit criteria
5. `prd-phase-3-queue-and-scheduling.md` and `test-spec-phase-3-queue-and-scheduling.md` for the active next-phase execution brief
6. `archive-map-gsd-to-omx.md` for traceability back to archived GSD artifacts

## Non-authoritative planning surfaces

The following remain in-repo for reference only and must not be treated as the active plan:

- `.planning/`
- legacy GSD phase plans, summaries, and state files
- ad hoc notes outside `.omx/plans/` unless a doc here explicitly promotes them

## Immutable migration anchors

| Anchor                                 | Value                          |
| -------------------------------------- | ------------------------------ |
| Authority flipped on                   | 2026-04-12                     |
| Source branch at migration             | `main`                         |
| Archived planning tree                 | `.planning/`                   |
| Active planning tree                   | `.omx/plans/`                  |
| Product milestone at migration         | Phase 1 complete; Phase 2 next |
| Completed v1 requirements at migration | 5 / 19                         |
| Current shipped surface                | Linked-account workspace       |
| Repo verification entrypoint           | `pnpm run check`               |

These anchors exist so future edits can tell what was true when OMX took over planning authority.

## Planning rules after migration

- Keep Broadcast's core value intact: compose once, broadcast reliably, and always know exactly what happened on each destination.
- Preserve the local/private, single-operator deployment model unless a later planning decision explicitly changes it.
- Do not begin implementation from roadmap notes alone. Execution should start only after a phase-specific PRD and paired verification/test spec are authored under `.omx/plans/` for the next approved phase.
- Treat `.planning/` as an archive. Add only narrow archive notes there; do not resume active planning in that tree.
- If future roadmap normalization is needed, record it as an OMX planning decision rather than silently mutating archived GSD expectations.

## Current planning target

The active next-phase planning target is **Phase 3 — Queue and Scheduling**. The current approved planning pair is:

- `.omx/plans/prd-phase-3-queue-and-scheduling.md`
- `.omx/plans/test-spec-phase-3-queue-and-scheduling.md`

Implementation can now start from that pair without consulting archived GSD phase plans.
