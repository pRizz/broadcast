# Feature Research

**Domain:** local-first multi-platform social broadcasting via browser automation
**Researched:** 2026-04-11
**Confidence:** MEDIUM

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Linked account CRUD | Operators need to manage where posts go before anything else works | MEDIUM | Must include enable/disable, platform metadata, and auth-state references. |
| Draft composer with destination selection | A broadcaster is unusable without a fast way to write once and target many accounts | MEDIUM | Text-first is enough for MVP. |
| Queueing / scheduling | Operators expect to prepare work and release it later, not only post immediately | MEDIUM | Needs local timezone clarity and due-job tracking. |
| Per-destination status tracking | Browser automation can fail partially; the operator must know exactly which destinations succeeded | HIGH | Requires separate attempt records per post target. |
| Retry and failure evidence | Partial failure is normal in UI automation, so the tool must support controlled retries | HIGH | Screenshots/logs materially improve recoverability. |
| History and filters | Operators need an audit trail of what was sent and what failed | MEDIUM | Filter by platform, account, date, and status. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Linked-account readiness checks | Prevents dispatching against expired auth or broken selectors before the queue runs | MEDIUM | High leverage for a browser-automation product. |
| Selective retry by failed destination | Keeps the operator from re-posting to successful platforms | MEDIUM | Strong fit for partial-failure workflows. |
| Platform-normalization guidance in the composer | Helps the operator adapt copy before broadcast when platform constraints differ | HIGH | Useful, but can follow after basic reliability. |
| Reusable post templates / duplication from history | Speeds recurring publishing workflows | LOW | Strong v1.x candidate after the core loop works. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Rich media/video support in the first milestone | It feels like a complete social scheduler | Browser automation for uploads multiplies edge cases and obscures the core dispatch model | Start with text posts only, then add media once dispatch reliability is proven |
| Multi-user roles and collaboration | Feels like the "professional" version of a dashboard | Adds auth, authorization, audit complexity, and local-secret handling before the single-user workflow is stable | Keep v1 single-operator and local/private |
| Auto-posting every destination in uncontrolled parallel | Seems faster | Increases duplicate-post risk, auth collisions, and harder-to-debug failures | Queue jobs centrally and lock per linked account |
| Platform APIs as a parallel v1 path | Seems cleaner on paper | Doubles integration complexity and conflicts with the deliberate browser-automation strategy | Keep API integrations deferred to a later milestone |

## Feature Dependencies

```text
Linked account management
    └──requires──> stored auth state + adapter config

Draft composer
    └──requires──> linked account selection

Queueing / scheduling
    └──requires──> draft composer

Dispatch execution
    └──requires──> queueing / scheduling
                       └──requires──> linked account readiness

History / filters
    └──requires──> dispatch attempt records

Selective retry
    └──requires──> per-destination status tracking
```

### Dependency Notes

- **Dispatch execution requires linked account readiness:** running against stale auth or broken account config is the fastest path to noisy failures.
- **History depends on attempt records:** a post-level status alone is not enough when one destination succeeds and another fails.
- **Selective retry depends on per-destination state:** retries must know what already succeeded to avoid duplicate posting.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] Linked account CRUD with enable/disable and readiness checks — the operator needs confidence that targets are real and usable.
- [ ] Text-post drafting and destination targeting — the core compose-once workflow.
- [ ] Immediate and scheduled queueing — supports both "post now" and "prepare ahead" usage.
- [ ] Playwright-based dispatch engine — the chosen integration model.
- [ ] Per-destination attempt history with retry — required for trust in partial-failure cases.
- [ ] History view with filtering — necessary to answer "what happened?" after dispatches run.

### Add After Validation (v1.x)

- [ ] Duplicate past posts into new drafts — add when the operator starts reusing similar copy patterns.
- [ ] Reusable templates / snippets — add when manual drafting becomes the bottleneck.
- [ ] Richer queue controls such as pause windows or per-platform throttling — add when the single-queue flow proves too coarse.

### Future Consideration (v2+)

- [ ] Media attachments and upload workflows — defer until text posting is stable.
- [ ] Direct API-based adapters where justified — defer until the UI-automation path proves the product value.
- [ ] Multi-user accounts, auth, and hosted deployment — defer until the tool needs to move beyond local/private operation.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Linked account CRUD | HIGH | MEDIUM | P1 |
| Draft composer + targeting | HIGH | MEDIUM | P1 |
| Queueing / scheduling | HIGH | MEDIUM | P1 |
| Dispatch engine | HIGH | HIGH | P1 |
| Per-destination status + retry | HIGH | HIGH | P1 |
| History + filters | HIGH | MEDIUM | P1 |
| Readiness checks | HIGH | MEDIUM | P2 |
| Template library | MEDIUM | LOW | P2 |
| Rich media support | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Buffer/Hootsuite-style tools | API-first self-hosted tools | Our Approach |
|---------|------------------------------|-----------------------------|--------------|
| Broadcasting | Usually API-driven and SaaS-hosted | Usually API-driven and credentials-heavy | Local/private operator workflow with browser automation adapters |
| Failure visibility | Often abstracted into platform sync statuses | Varies widely | First-class per-destination attempt history and evidence |
| Account management | Team-oriented and permissioned | Usually technical and integration-focused | Single-operator linked-account CRUD with explicit readiness |

## Sources

- User-provided product brief in this thread
- Common product expectations from multi-platform publishing dashboards
- [Playwright auth docs](https://playwright.dev/docs/auth)
- [SolidStart docs](https://docs.solidjs.com/solid-start)
- [Drizzle SQLite docs](https://orm.drizzle.team/docs/get-started-sqlite)

---
*Feature research for: local-first multi-platform social broadcasting via browser automation*
*Researched: 2026-04-11*
