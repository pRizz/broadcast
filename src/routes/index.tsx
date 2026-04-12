import {
  createAsync,
  type RouteDefinition,
  useLocation,
} from "@solidjs/router";
import { createMemo, ErrorBoundary, For, Show, Suspense } from "solid-js";
import { LinkedAccountCard } from "~/components/linked-account-card";
import { LinkedAccountCreateForm } from "~/components/linked-account-create-form";
import { ProvenancePanel } from "~/components/provenance-panel";
import { WorkspaceShell } from "~/components/workspace-shell";
import { getAccountWorkspace } from "~/lib/accounts/api";

export const route = {
  preload() {
    return getAccountWorkspace();
  },
} satisfies RouteDefinition;

export default function Home() {
  const workspace = createAsync(() => getAccountWorkspace(), {
    deferStream: true,
  });
  const location = useLocation();

  const maybeFeedbackMessage = createMemo(() => location.query.message);
  const feedbackTone = createMemo(() =>
    location.query.severity === "error" ? "error" : "success",
  );

  return (
    <ErrorBoundary
      fallback={
        <WorkspaceShell>
          <section class="panel section-card">
            <p class="eyebrow">Load failure</p>
            <h2>The linked account workspace could not load.</h2>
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
          {(accountWorkspace) => (
            <WorkspaceShell>
              <div class="stack">
                <section class="panel section-card stack">
                  <div>
                    <p class="eyebrow">Linked account workspace</p>
                    <h2>Phase 1 deliverable</h2>
                    <p class="section-copy">
                      The operator can now define account metadata, keep auth
                      artifacts inside{" "}
                      <code>{accountWorkspace().artifactPaths.authRoot}</code>,
                      and validate whether each account looks automation-ready
                      before any real queue execution exists.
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
                        {accountWorkspace().stats.activeCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Enabled</p>
                      <p class="stat-card__value">
                        {accountWorkspace().stats.enabledCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Ready</p>
                      <p class="stat-card__value">
                        {accountWorkspace().stats.readyCount}
                      </p>
                    </div>
                    <div class="stat-card">
                      <p class="stat-card__label">Archived</p>
                      <p class="stat-card__value">
                        {accountWorkspace().stats.archivedCount}
                      </p>
                    </div>
                  </div>
                </section>

                <div class="section-grid">
                  <LinkedAccountCreateForm
                    authRoot={accountWorkspace().artifactPaths.authRoot}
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
                      when={accountWorkspace().activeAccounts.length > 0}
                      fallback={
                        <div class="empty-state">
                          No linked accounts yet. Start with the social
                          destinations you plan to support in the first
                          broadcast milestone.
                        </div>
                      }
                    >
                      <div class="account-list">
                        <For each={accountWorkspace().activeAccounts}>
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

                <Show when={accountWorkspace().archivedAccounts.length > 0}>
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
                      <For each={accountWorkspace().archivedAccounts}>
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

                <ProvenancePanel metadata={accountWorkspace().metadata} />
              </div>
            </WorkspaceShell>
          )}
        </Show>
      </Suspense>
    </ErrorBoundary>
  );
}
