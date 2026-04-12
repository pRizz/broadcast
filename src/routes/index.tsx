import {
  createAsync,
  type RouteDefinition,
  useLocation,
} from "@solidjs/router";
import { createMemo, ErrorBoundary, For, Show, Suspense } from "solid-js";
import { LinkedAccountCard } from "~/components/linked-account-card";
import { LinkedAccountCreateForm } from "~/components/linked-account-create-form";
import { PostDraftCard } from "~/components/post-draft-card";
import { PostDraftCreateForm } from "~/components/post-draft-create-form";
import { ProvenancePanel } from "~/components/provenance-panel";
import { QueuedPostDraftCard } from "~/components/queued-post-draft-card";
import { WorkspaceShell } from "~/components/workspace-shell";
import { getAccountWorkspace } from "~/lib/accounts/api";
import { getDraftWorkspace } from "~/lib/posts/api";

export const route = {
  preload() {
    return Promise.all([getAccountWorkspace(), getDraftWorkspace()]);
  },
} satisfies RouteDefinition;

export default function Home() {
  const accountWorkspace = createAsync(() => getAccountWorkspace(), {
    deferStream: true,
  });
  const draftWorkspace = createAsync(() => getDraftWorkspace(), {
    deferStream: true,
  });
  const location = useLocation();

  const maybeFeedbackMessage = createMemo(() => location.query.message);
  const feedbackTone = createMemo(() =>
    location.query.severity === "error" ? "error" : "success",
  );
  const workspace = createMemo(() => {
    const maybeAccountWorkspace = accountWorkspace();
    const maybeDraftWorkspace = draftWorkspace();

    if (!maybeAccountWorkspace || !maybeDraftWorkspace) {
      return null;
    }

    return {
      account: maybeAccountWorkspace,
      draft: maybeDraftWorkspace,
    };
  });

  return (
    <ErrorBoundary
      fallback={
        <WorkspaceShell>
          <section class="panel section-card">
            <p class="eyebrow">Load failure</p>
            <h2>The Broadcast workspace could not load.</h2>
            <p class="section-copy">
              Refresh the page or inspect the local server logs for the failing
              query.
            </p>
          </section>
        </WorkspaceShell>
      }
    >
      <Suspense>
        <Show when={workspace()}>
          {(workspace) => (
            <WorkspaceShell>
              <div class="stack">
                <section class="panel section-card stack">
                  <div>
                    <p class="eyebrow">Operator workspace</p>
                    <h2>Accounts + drafts</h2>
                    <p class="section-copy">
                      Broadcast now covers the linked-account foundation plus
                      the Phase 2 draft composer. The operator can write once,
                      keep draft content local, and target enabled accounts
                      before queueing exists.
                    </p>
                  </div>

                  <Show when={maybeFeedbackMessage()}>
                    <div class="feedback" data-tone={feedbackTone()}>
                      {maybeFeedbackMessage()}
                    </div>
                  </Show>

                  <div class="stats-grid">
                    <div class="stat-card">
                      <p class="stat-card__label">Active accounts</p>
                      <p class="stat-card__value">
                        {workspace().account.stats.activeCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Ready accounts</p>
                      <p class="stat-card__value">
                        {workspace().account.stats.readyCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Queued drafts</p>
                      <p class="stat-card__value">
                        {workspace().draft.stats.queuedCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Due destinations</p>
                      <p class="stat-card__value">
                        {workspace().draft.stats.dueDestinationCount}
                      </p>
                    </div>
                  </div>
                </section>

                <div class="section-grid">
                  <LinkedAccountCreateForm
                    authRoot={workspace().account.artifactPaths.authRoot}
                  />

                  <section class="panel section-card stack">
                    <div>
                      <p class="eyebrow">Accounts</p>
                      <h2>Configured destinations</h2>
                      <p class="section-copy">
                        Active records stay editable. Archiving removes an
                        account from future broadcasts without deleting the row
                        needed for later historical references.
                      </p>
                    </div>

                    <Show
                      when={workspace().account.activeAccounts.length > 0}
                      fallback={
                        <div class="empty-state">
                          No linked accounts yet. Start with the social
                          destinations you plan to support in the first
                          broadcast milestone.
                        </div>
                      }
                    >
                      <div class="account-list">
                        <For each={workspace().account.activeAccounts}>
                          {(account) => (
                            <LinkedAccountCard
                              account={account}
                              mode="active"
                            />
                          )}
                        </For>
                      </div>
                    </Show>
                  </section>
                </div>

                <Show when={workspace().account.archivedAccounts.length > 0}>
                  <section class="panel section-card stack">
                    <div>
                      <p class="eyebrow">Archive</p>
                      <h2>Archived accounts</h2>
                      <p class="section-copy">
                        These records stay visible for future audit/history
                        joins even after they leave the active workspace.
                      </p>
                    </div>

                    <div class="account-list">
                      <For each={workspace().account.archivedAccounts}>
                        {(account) => (
                          <LinkedAccountCard
                            account={account}
                            mode="archived"
                          />
                        )}
                      </For>
                    </div>
                  </section>
                </Show>

                <div class="section-grid">
                  <PostDraftCreateForm
                    destinationOptions={workspace().draft.destinationOptions}
                  />

                  <section class="panel section-card stack">
                    <div>
                      <p class="eyebrow">Draft composer</p>
                      <h2>Active drafts</h2>
                      <p class="section-copy">
                        Build unpublished text posts, keep destination choices
                        explicit, and leave queue timing for the next phase.
                      </p>
                    </div>

                    <Show
                      when={workspace().draft.activeDrafts.length > 0}
                      fallback={
                        <div class="empty-state">
                          No drafts yet. Save a message here before scheduling
                          and runner phases exist.
                        </div>
                      }
                    >
                      <div class="draft-list">
                        <For each={workspace().draft.activeDrafts}>
                          {(draft) => (
                            <PostDraftCard
                              draft={draft}
                              destinationOptions={
                                workspace().draft.destinationOptions
                              }
                              mode="active"
                            />
                          )}
                        </For>
                      </div>
                    </Show>
                  </section>
                </div>

                <Show when={workspace().draft.archivedDrafts.length > 0}>
                  <section class="panel section-card stack">
                    <div>
                      <p class="eyebrow">Draft archive</p>
                      <h2>Archived drafts</h2>
                      <p class="section-copy">
                        Archived drafts stay visible until the operator decides
                        to delete them permanently.
                      </p>
                    </div>

                    <div class="draft-list">
                      <For each={workspace().draft.archivedDrafts}>
                        {(draft) => (
                          <PostDraftCard
                            draft={draft}
                            destinationOptions={
                              workspace().draft.destinationOptions
                            }
                            mode="archived"
                          />
                        )}
                      </For>
                    </div>
                  </section>
                </Show>

                <Show when={workspace().draft.queuedDrafts.length > 0}>
                  <section class="panel section-card stack">
                    <div>
                      <p class="eyebrow">Queue</p>
                      <h2>Queued drafts</h2>
                      <p class="section-copy">
                        These drafts are locked for queue execution. Pause,
                        resume, or cancel destinations before the runner phase
                        exists.
                      </p>
                    </div>

                    <div class="draft-list">
                      <For each={workspace().draft.queuedDrafts}>
                        {(draft) => <QueuedPostDraftCard draft={draft} />}
                      </For>
                    </div>
                  </section>
                </Show>

                <ProvenancePanel metadata={workspace().account.metadata} />
              </div>
            </WorkspaceShell>
          )}
        </Show>
      </Suspense>
    </ErrorBoundary>
  );
}
