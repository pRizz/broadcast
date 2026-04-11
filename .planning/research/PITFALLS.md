# Pitfalls Research

**Domain:** local-first multi-platform social broadcasting via browser automation
**Researched:** 2026-04-11
**Confidence:** MEDIUM

## Critical Pitfalls

### Pitfall 1: Brittle Platform Selectors

**What goes wrong:**
Platform UI changes break the posting flow, so dispatches suddenly start failing after a website redesign or DOM tweak.

**Why it happens:**
Browser automation often gets written as one-off scripts with fragile selectors and no validation path.

**How to avoid:**
Create adapter modules per platform, centralize selectors, add readiness/validation checks per linked account, and capture screenshots/logs on failure.

**Warning signs:**
Frequent "element not found" failures, adapters copying selectors inline, or no easy dry-run validation for an account.

**Phase to address:**
Phase 1 for readiness checks, Phase 4 for adapter architecture and evidence capture.

---

### Pitfall 2: No Separation Between Post, Target, and Attempt

**What goes wrong:**
Retries create duplicate posts, successful destinations get re-run unnecessarily, and history becomes impossible to trust.

**Why it happens:**
It feels simpler to attach one status field to the post record and call it done.

**How to avoid:**
Model posts, selected destinations, and attempts separately from day one. Make retries create new attempts against failed destinations only.

**Warning signs:**
Single status columns trying to represent queue state, success, and failure across multiple platforms.

**Phase to address:**
Phase 1 for schema design, Phase 3 for queue semantics, Phase 4 for retry implementation.

---

### Pitfall 3: Auth State Stored Unsafely

**What goes wrong:**
Sensitive browser state ends up committed to git or mixed into normal app assets, creating security and portability problems.

**Why it happens:**
Playwright storage-state files are convenient, so teams treat them like ordinary fixtures.

**How to avoid:**
Store auth state in explicit gitignored local directories, reference it by path from linked-account records, and never commit the underlying files.

**Warning signs:**
Auth JSON files appearing in the repo, screenshots/traces mixed into source control, or account configs embedding raw cookies.

**Phase to address:**
Phase 1 when linked-account storage conventions are created.

---

### Pitfall 4: Concurrent Runs Against the Same Account

**What goes wrong:**
Multiple browser sessions compete for the same account, producing duplicate posts, modal conflicts, or invalid session state.

**Why it happens:**
Queue workers are allowed to claim any job without account-level locking.

**How to avoid:**
Add per-account dispatch locks and keep initial concurrency intentionally low until the queue model is proven.

**Warning signs:**
The same linked account shows overlapping attempt timestamps or intermittent "already open" / "session expired" behavior.

**Phase to address:**
Phase 3 for queue structure, Phase 4 for runner locking.

---

### Pitfall 5: Partial Failures Have No Useful Evidence

**What goes wrong:**
The operator sees "failed" but cannot tell whether the platform UI changed, auth expired, or the content violated a constraint.

**Why it happens:**
The runner records only an exception message and discards screenshots, URLs, or step context.

**How to avoid:**
Capture structured attempt metadata, relevant page URLs, and optional screenshots or traces for every error/failure outcome.

**Warning signs:**
Failure logs that read like generic stack traces with no platform context or reproduction clues.

**Phase to address:**
Phase 4 for runner evidence capture, Phase 5 for operator visibility.

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hard-coding platform-specific branching in one runner file | Faster MVP coding | Becomes unmaintainable as soon as a second platform diverges | Never once multiple platforms are in scope |
| Skipping DB-backed queue state and relying on in-memory timers | Minimal initial code | Loses jobs on restart and breaks history | Acceptable only for throwaway prototypes, not this project |
| Reusing one generic failure status with no reason taxonomy | Less schema work | Makes retry decisions and operator triage much worse | Acceptable only for the first schema spike, not for v1 |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Playwright auth state | Treating stored auth as reusable forever | Add explicit account readiness checks and operator-visible freshness signals |
| Platform composer UI | Assuming the same selector path works for every account or locale | Keep selectors isolated per platform and validate against real logged-in sessions |
| Local filesystem evidence | Writing screenshots/logs into tracked source directories | Use dedicated gitignored artifact directories |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Launching too many browsers in parallel | CPU spikes, timeouts, flaky runs | Bound concurrency and lock by account | Usually noticeable even on a single laptop |
| Rendering full attempt history on every screen load | Slow dashboards and large DB reads | Add filtered queries and summary projections | Breaks once historical attempts become the dominant dataset |
| Recomputing post status from raw attempts in the UI only | Inconsistent views and extra client work | Persist derived status or expose summary queries from the server | Breaks as history grows and filters multiply |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Committing auth-state files | Account takeover from leaked browser sessions | Keep auth files gitignored and stored outside tracked assets |
| Binding the local app broadly without intent | Exposes a private operator tool on the network | Default to localhost-only deployment and document any override clearly |
| Capturing sensitive screenshots without retention rules | Secrets or PII leak into evidence archives | Keep evidence local, scoped, and easy to purge |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Showing only one overall post status | Operator cannot tell which destination failed | Show per-destination state prominently everywhere |
| Making retry actions re-run successful destinations too | Duplicate posts and loss of trust | Retry only failed/error targets by default |
| Hiding queue timing rules | Operator does not know when a post will actually run | Make scheduled time, pending state, and due logic explicit in the UI |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Linked accounts:** Often missing a real readiness check — verify expired auth states fail clearly before queueing.
- [ ] **Draft queueing:** Often missing cancellation semantics — verify queued destinations can be paused or canceled before dispatch.
- [ ] **Dispatch runner:** Often missing account locking — verify one account cannot be used by overlapping runs.
- [ ] **History view:** Often missing error evidence — verify failures expose enough detail to decide whether to retry.

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Brittle selectors | MEDIUM | Patch the platform adapter, re-run readiness validation, and retry affected destinations only |
| Bad state model | HIGH | Run a schema migration to split post/target/attempt entities and backfill existing data |
| Missing failure evidence | MEDIUM | Add evidence capture, reproduce on a staging account, and enrich historic failure taxonomy |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Brittle platform selectors | Phase 1 and Phase 4 | Linked-account validation passes and adapter failures capture evidence |
| No separation between post, target, and attempt | Phase 1 | Schema and domain tests prove partial success/retry behavior |
| Auth state stored unsafely | Phase 1 | Auth/evidence paths are gitignored and referenced indirectly |
| Concurrent runs against the same account | Phase 3 and Phase 4 | Queue tests prove account-level locking |
| Partial failures without evidence | Phase 4 and Phase 5 | Failure UI shows reason plus artifact references |

## Sources

- [Playwright auth docs](https://playwright.dev/docs/auth)
- [Drizzle SQLite docs](https://orm.drizzle.team/docs/get-started-sqlite)
- User brief and domain-specific browser automation experience patterns

---
*Pitfalls research for: local-first multi-platform social broadcasting via browser automation*
*Researched: 2026-04-11*
