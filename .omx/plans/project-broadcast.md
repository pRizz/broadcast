# Broadcast project brief

## Product statement

Broadcast is a local-first, private SolidStart application for drafting one text post, selecting multiple linked social destinations, and dispatching that post through authenticated browser automations while preserving durable per-destination history.

## Core value

Compose once, broadcast reliably, and always know exactly what happened on each destination.

## What is already shipped

Phases 1 and 2 are complete and establish the current product baseline:

- linked-account CRUD for platform, label, handle, auth-state path, notes, and enabled state
- readiness checks that classify accounts before future queue execution exists
- text draft CRUD with destination selection from enabled linked accounts
- a local SQLite/Drizzle foundation with soft-delete support for historical references
- an operator-facing SolidStart workspace that exposes build provenance in the UI

Current code evidence:

- `drizzle/schema.ts` defines the linked-account persistence model
- `src/lib/accounts/*` owns linked-account actions, validation, readiness, and read models
- `src/routes/index.tsx` renders the Phase 1 operator workspace

## Active v1 scope

Broadcast v1 still aims to deliver:

1. text draft creation and unpublished lifecycle management
2. destination selection from enabled linked accounts
3. immediate and scheduled queueing
4. Playwright-based dispatch execution with retries, evidence, and account locking
5. history and diagnostics views for operator trust

## Explicit non-goals

- official platform APIs as the primary integration path in v1
- hosted SaaS or multi-user collaboration in v1
- rich media and video workflows in v1
- remote-first infrastructure before the single-machine workflow proves out

## Constraints to preserve

- **Stack:** SolidStart + TypeScript for the app shell
- **Persistence:** SQLite with Drizzle for durable local state
- **Automation:** Playwright-driven browser flows instead of official APIs
- **Deployment:** local/private, optimized for one trusted operator
- **Reliability:** per-destination state, outcome, and failure reasoning are mandatory

## Architecture guardrails

- Keep business rules in testable TypeScript modules and push DB/browser effects to thin boundaries.
- Preserve the separation between posts, selected destinations, and attempts once posting work begins.
- Keep auth-state and evidence files in explicit gitignored local directories rather than tracked source paths.
- Treat account-level locking and evidence capture as first-class parts of the runner design, not optional polish.

## Planning decisions carried forward from GSD

- The current five-phase ordering still fits the product-risk profile, so OMX keeps it for now instead of rebucketing during the authority migration.
- Phase 1 remains the canonical shipped baseline.
- Future reorganization is allowed only when it improves clarity without weakening the product's auditability or local/private posture.

## Current next step

The next planning deliverable is a Phase 3 execution brief for queue and scheduling. That brief should define queue rows, due semantics, and pre-run controls before the automation runner begins to claim work.
