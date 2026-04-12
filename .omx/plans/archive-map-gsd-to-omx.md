# GSD to OMX archive map

This document preserves traceability from the archived GSD planning tree to the active OMX planning tree.

## Migration anchors

| Anchor                                  | Value                                           |
| --------------------------------------- | ----------------------------------------------- |
| Migration date                          | 2026-04-12                                      |
| Migration task                          | GSD planning authority → OMX planning authority |
| Preserved archive tree                  | `.planning/`                                    |
| New active planning tree                | `.omx/plans/`                                   |
| Completed roadmap baseline at migration | Phase 1 complete, Phases 2–5 pending            |
| Requirement baseline at migration       | 19 v1 requirements, 5 complete                  |
| Implementation during migration         | None                                            |

## Artifact mapping

| Archived GSD artifact                            | OMX replacement / interpretation                                      | Notes                                                                                      |
| ------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `.planning/PROJECT.md`                           | `.omx/plans/project-broadcast.md`                                     | Product statement, scope, constraints, and major planning decisions carried forward        |
| `.planning/REQUIREMENTS.md`                      | `.omx/plans/requirements-broadcast.md`                                | Requirement IDs and statuses preserved                                                     |
| `.planning/ROADMAP.md`                           | `.omx/plans/roadmap-broadcast.md`                                     | Five-phase ordering retained intentionally during authority migration                      |
| `.planning/STATE.md`                             | `.omx/plans/README.md` + `.omx/plans/roadmap-broadcast.md`            | Current focus and authority rules moved into OMX governance + roadmap docs                 |
| `.planning/research/SUMMARY.md`                  | `.omx/plans/project-broadcast.md` + `.omx/plans/roadmap-broadcast.md` | Research conclusions distilled into guardrails and sequencing rationale                    |
| `.planning/research/ARCHITECTURE.md`             | `.omx/plans/project-broadcast.md`                                     | Functional-core / imperative-shell and adapter boundaries preserved as guardrails          |
| `.planning/research/FEATURES.md`                 | `.omx/plans/requirements-broadcast.md`                                | Feature scope preserved through the requirement catalog                                    |
| `.planning/research/PITFALLS.md`                 | `.omx/plans/project-broadcast.md` + `.omx/plans/roadmap-broadcast.md` | Risk-driven safeguards preserved as planning constraints and exit criteria                 |
| `.planning/research/STACK.md`                    | `.omx/plans/project-broadcast.md`                                     | Stack constraints preserved; package-manager churn intentionally avoided                   |
| `.planning/phases/01-linked-account-workspace/*` | `.omx/plans/roadmap-broadcast.md`                                     | Phase 1 completion is preserved as the shipped baseline rather than recopied file-for-file |
| `.planning/config.json`                          | No OMX replacement                                                    | Kept as archival process metadata only                                                     |

## Authority rule after migration

If a `.planning/*` file conflicts with a `.omx/plans/*` file, the `.omx/plans/*` file wins.

## What stayed intentionally unchanged

- Broadcast remains a local/private SolidStart + TypeScript + SQLite + Playwright product.
- The five-phase roadmap order remains intact for now.
- Requirement IDs remain stable.
- `.planning/` remains available for historical reference and auditability.

## What changed intentionally

- Planning authority moved from GSD artifacts to OMX artifacts.
- Legacy GSD state/process files are no longer the active source of truth.
- Future execution must start from OMX-authored phase briefs instead of GSD phase plans.
