# Broadcast requirements catalog

This file is the authoritative requirement inventory for Broadcast after the OMX planning migration.

## Status snapshot

- v1 requirements: 19
- Completed: 9
- Pending: 10
- Deferred to later releases: 5

## Completed v1 requirements

| ID      | Requirement                                                                            | Status   | Notes                                          |
| ------- | -------------------------------------------------------------------------------------- | -------- | ---------------------------------------------- |
| ACCT-01 | Add a linked account with platform, display name, and automation configuration details | Complete | Implemented in the linked-account workspace    |
| ACCT-02 | Edit linked-account metadata, auth-state reference, and posting settings               | Complete | Implemented in the linked-account workspace    |
| ACCT-03 | Disable a linked account so it is excluded from new broadcasts                         | Complete | Implemented with enabled/disabled controls     |
| ACCT-04 | Remove a linked account without erasing historical references                          | Complete | Implemented as soft-delete/archive behavior    |
| ACCT-05 | Run a readiness check and show whether a linked account is usable for posting          | Complete | Implemented through readiness status + message |

## Active pending v1 requirements

### Draft composer

| ID      | Requirement                                                       | Planned phase |
| ------- | ----------------------------------------------------------------- | ------------- |
| POST-01 | Create a text draft with body content and an internal title/label | Complete      |
| POST-02 | Edit an unpublished draft without dispatching it                  | Complete      |
| POST-03 | Archive or delete an unpublished draft                            | Complete      |
| POST-04 | Select one or more enabled linked accounts as draft destinations  | Complete      |

### Queue and scheduling

| ID     | Requirement                                                          | Planned phase |
| ------ | -------------------------------------------------------------------- | ------------- |
| QUE-01 | Queue a draft for immediate dispatch                                 | Phase 3       |
| QUE-02 | Schedule a draft for future dispatch using the operator's local time | Phase 3       |
| QUE-03 | Pause or cancel a queued destination before dispatch begins          | Phase 3       |
| QUE-04 | Dispatch only due queued destinations and keep future ones pending   | Phase 3       |

### Dispatch runner

| ID      | Requirement                                                                | Planned phase |
| ------- | -------------------------------------------------------------------------- | ------------- |
| DISP-01 | Execute a queued destination using stored authenticated browser state      | Phase 4       |
| DISP-02 | Record each destination attempt with explicit lifecycle states             | Phase 4       |
| DISP-03 | Store machine-readable failure reasons and optional evidence references    | Phase 4       |
| DISP-04 | Retry only failed or errored destinations without recreating the full post | Phase 4       |

### History and operations

| ID      | Requirement                                                        | Planned phase |
| ------- | ------------------------------------------------------------------ | ------------- |
| HIST-01 | Browse historical posts with overall and per-destination outcomes  | Phase 5       |
| HIST-02 | Filter history by platform, linked account, status, and date range | Phase 5       |

## Deferred requirements

| ID      | Requirement                                     | Deferred rationale                                      |
| ------- | ----------------------------------------------- | ------------------------------------------------------- |
| CONT-01 | Image attachments for supported platforms       | Text-first v1 keeps dispatch scope controllable         |
| CONT-02 | Video or richer media workflows                 | Media complexity would dominate reliability work        |
| PROD-01 | Reusable post templates or snippets             | Useful later, not required to validate v1               |
| PROD-02 | Direct platform API integrations                | Conflicts with the browser-automation-first v1 strategy |
| PROD-03 | Shared multi-user workspace with auth and roles | Outside the local/private single-operator scope         |

## Traceability by roadmap phase

| Phase                              | Requirements                                  |
| ---------------------------------- | --------------------------------------------- |
| Phase 1 — Linked Account Workspace | ACCT-01, ACCT-02, ACCT-03, ACCT-04, ACCT-05   |
| Phase 2 — Draft Composer           | POST-01, POST-02, POST-03, POST-04 (complete) |
| Phase 3 — Queue and Scheduling     | QUE-01, QUE-02, QUE-03, QUE-04                |
| Phase 4 — Broadcast Runner         | DISP-01, DISP-02, DISP-03, DISP-04            |
| Phase 5 — History and Operations   | HIST-01, HIST-02                              |

## Requirement governance

- Preserve requirement IDs across planning updates so implementation and history stay traceable.
- Record status changes here first, then reflect them in `roadmap-broadcast.md`.
- If a requirement is split, merged, or retired later, note the rationale explicitly instead of silently renumbering it away.
