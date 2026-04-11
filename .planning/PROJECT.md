# Broadcast

## What This Is

Broadcast is a local-first, private SolidStart web app for composing one social post, selecting multiple linked social accounts, and dispatching that post across those destinations from a single operator workspace. Instead of relying on official platform APIs, it uses authenticated Playwright-driven browser automations to perform posting actions in the target platforms' web UIs while keeping a durable record of every attempt and outcome.

## Core Value

Compose once, broadcast reliably, and always know exactly what happened on each destination.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope. Building toward these. -->

- [ ] Create, edit, queue, and manage text-post drafts from a single local operator UI.
- [ ] Link multiple social accounts and manage their enabled state and automation readiness.
- [ ] Broadcast one post to multiple selected accounts through Playwright-driven browser automations.
- [ ] Persist queue state, per-destination attempts, failures, and historical outcomes in SQLite.
- [ ] Let the operator retry failures confidently without losing history.

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Official platform APIs as the primary integration path — v1 intentionally optimizes for browser automation because API access is inconsistent and outside the current strategy.
- Multi-user collaboration or hosted SaaS deployment — the initial product is for a single trusted operator running locally/private.
- Rich media, video, and asset-library workflows — start with text posts so dispatch reliability and state tracking get solved first.
- Cross-device sync and cloud workers — unnecessary complexity before the local operator workflow is proven.

## Context

The app is being built in a clean greenfield repository named `broadcast`. The operator wants a pragmatic social publishing control panel that can draft text posts, target multiple linked accounts such as X, Facebook, and Primal, and dispatch them without depending on official platform APIs.

Because the integrations are browser-automation driven, the product needs a strong separation between core post/queue domain logic and the imperative adapter layer that actually opens browsers, uses stored authenticated state, fills forms, and clicks publish controls. Platform UI drift, per-account auth state, and partial failure handling are first-order concerns rather than edge cases.

SQLite is sufficient for the initial deployment model because this is a single-operator local/private tool with modest concurrency requirements. The important persistence needs are durable post history, queued work, per-destination execution attempts, retry tracking, and evidence capture for failures.

## Constraints

- **Tech stack**: SolidStart with TypeScript — the user explicitly wants a SolidJS website with a server-capable local app shell.
- **Persistence**: SQLite — lightweight, local, and sufficient for queue, history, and linked-account state.
- **Integration model**: Playwright browser automation instead of official APIs — platform actions must be driven through authenticated web UIs.
- **Deployment**: Local/private only for v1 — optimize for a single trusted operator rather than public internet hardening or multi-tenant auth.
- **Reliability**: Per-destination auditability is mandatory — every post target needs an explicit state, outcome, and failure reason.

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use SolidStart as the full-stack app shell | The product needs a SolidJS UI plus local server endpoints for DB access and dispatch orchestration | — Pending |
| Use SQLite with Drizzle and a local file DB | Single-operator local/private usage does not justify heavier infrastructure, but still needs relational durability | — Pending |
| Model posts, destinations, and dispatch attempts separately | Reliable retries and history require explicit per-destination state rather than a single post-level status | — Pending |
| Use Playwright-based platform adapters with stored authenticated browser state | The desired integration path is UI automation, not official APIs | — Pending |
| Keep v1 single-operator with no app-level multi-user auth | Local/private deployment keeps scope focused on broadcasting reliability first | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-11 after initialization*
