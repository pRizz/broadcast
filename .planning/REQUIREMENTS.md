# Requirements: Broadcast

**Defined:** 2026-04-11
**Core Value:** Compose once, broadcast reliably, and always know exactly what happened on each destination.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Linked Accounts

- [x] **ACCT-01**: User can add a linked account with platform, display name, and automation configuration details
- [x] **ACCT-02**: User can edit a linked account's metadata, auth-state reference, and posting settings
- [x] **ACCT-03**: User can disable a linked account so it is excluded from new broadcasts
- [x] **ACCT-04**: User can remove a linked account without erasing historical post or attempt records
- [x] **ACCT-05**: User can run a readiness check for a linked account and see whether it is usable for posting

### Posts

- [ ] **POST-01**: User can create a text post draft with body content and an internal title/label
- [ ] **POST-02**: User can edit an unpublished draft without dispatching it
- [ ] **POST-03**: User can archive or delete an unpublished draft
- [ ] **POST-04**: User can select one or more enabled linked accounts as destinations for a post

### Queueing

- [ ] **QUE-01**: User can queue a draft for immediate dispatch
- [ ] **QUE-02**: User can schedule a draft for future dispatch using the operator's local date/time
- [ ] **QUE-03**: User can pause or cancel a queued destination before dispatch begins
- [ ] **QUE-04**: System dispatches only due queued destinations and keeps future destinations pending until their scheduled time

### Dispatch

- [ ] **DISP-01**: System can execute a text-post automation for a queued destination using stored authenticated browser state
- [ ] **DISP-02**: System records each destination attempt with status `pending`, `running`, `success`, `error`, or `failed`
- [ ] **DISP-03**: System stores a machine-readable failure reason and optional evidence reference for unsuccessful attempts
- [ ] **DISP-04**: User can retry only failed or errored destinations without recreating the entire post

### History

- [ ] **HIST-01**: User can browse historical posts and see both overall post state and per-destination outcomes
- [ ] **HIST-02**: User can filter historical results by platform, linked account, status, and date range

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Content Expansion

- **CONT-01**: User can attach images to supported platform posts
- **CONT-02**: User can attach videos or richer media workflows

### Product Expansion

- **PROD-01**: User can save reusable post templates or snippets
- **PROD-02**: User can use direct platform APIs where they are worth the added complexity
- **PROD-03**: Multiple users can share the same workspace with auth and role boundaries

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature                            | Reason                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------ |
| Public multi-tenant hosting        | The initial product is local/private and single-operator                 |
| Official platform APIs in v1       | The intended integration path is browser automation, not API adoption    |
| Rich media uploads in v1           | Would dominate complexity before dispatch reliability is solved          |
| Team collaboration / approvals     | Adds auth, permissions, and workflow scope too early                     |
| Analytics and engagement reporting | Useful later, but not required to validate core broadcasting reliability |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase   | Status   |
| ----------- | ------- | -------- |
| ACCT-01     | Phase 1 | Complete |
| ACCT-02     | Phase 1 | Complete |
| ACCT-03     | Phase 1 | Complete |
| ACCT-04     | Phase 1 | Complete |
| ACCT-05     | Phase 1 | Complete |
| POST-01     | Phase 2 | Pending  |
| POST-02     | Phase 2 | Pending  |
| POST-03     | Phase 2 | Pending  |
| POST-04     | Phase 2 | Pending  |
| QUE-01      | Phase 3 | Pending  |
| QUE-02      | Phase 3 | Pending  |
| QUE-03      | Phase 3 | Pending  |
| QUE-04      | Phase 3 | Pending  |
| DISP-01     | Phase 4 | Pending  |
| DISP-02     | Phase 4 | Pending  |
| DISP-03     | Phase 4 | Pending  |
| DISP-04     | Phase 4 | Pending  |
| HIST-01     | Phase 5 | Pending  |
| HIST-02     | Phase 5 | Pending  |

**Coverage:**

- v1 requirements: 19 total
- Mapped to phases: 19
- Unmapped: 0 ✓

---

_Requirements defined: 2026-04-11_
_Last updated: 2026-04-12 after Phase 1 completion_
