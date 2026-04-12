import { format } from "date-fns";
import {
  removeLinkedAccount,
  runLinkedAccountReadinessCheck,
  toggleLinkedAccount,
  updateLinkedAccount,
} from "~/lib/accounts/api";
import { linkedAccountPlatforms } from "~/lib/accounts/forms";
import type { LinkedAccountView } from "~/lib/accounts/types";

function formatTimestamp(maybeTimestamp: string | null): string {
  if (!maybeTimestamp) {
    return "Unavailable";
  }

  return format(new Date(maybeTimestamp), "MMM d, yyyy 'at' h:mm a");
}

function readinessTone(status: LinkedAccountView["readinessStatus"]) {
  if (status === "ready") {
    return "ready";
  }

  if (status === "error") {
    return "error";
  }

  return "muted";
}

export function LinkedAccountCard(props: {
  account: LinkedAccountView;
  mode: "active" | "archived";
}) {
  const isActive = () => props.mode === "active";

  return (
    <article class="account-card">
      <div class="account-card__header">
        <div class="account-card__heading">
          <div class="account-card__meta">
            <span class="badge" data-tone="muted">
              {props.account.platform}
            </span>
            <span
              class="badge"
              data-tone={readinessTone(props.account.readinessStatus)}
            >
              {props.account.readinessStatus}
            </span>
            <span class="badge" data-tone="muted">
              {props.account.isEnabled ? "enabled" : "disabled"}
            </span>
          </div>
          <h3 class="account-card__title">{props.account.label}</h3>
          <p class="section-copy">{props.account.handle}</p>
        </div>
      </div>

      <dl class="meta-list">
        <div>
          <dt>Auth state</dt>
          <dd>
            <code>{props.account.authStatePath}</code>
          </dd>
        </div>
        <div>
          <dt>Readiness</dt>
          <dd>{props.account.readinessMessage}</dd>
        </div>
        <div>
          <dt>Last checked</dt>
          <dd>{formatTimestamp(props.account.lastCheckedAt)}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatTimestamp(props.account.updatedAt)}</dd>
        </div>
        {!isActive() && (
          <div>
            <dt>Archived</dt>
            <dd>{formatTimestamp(props.account.deletedAt)}</dd>
          </div>
        )}
      </dl>

      {props.account.notes && <p class="section-copy">{props.account.notes}</p>}

      {isActive() ? (
        <div class="account-card__body">
          <form class="form-grid" action={updateLinkedAccount} method="post">
            <input type="hidden" name="accountId" value={props.account.id} />

            <div class="field-row">
              <div class="field">
                <label for={`platform-${props.account.id}`}>Platform</label>
                <select
                  id={`platform-${props.account.id}`}
                  name="platform"
                  value={props.account.platform}
                >
                  {linkedAccountPlatforms.map((platform) => (
                    <option value={platform}>{platform}</option>
                  ))}
                </select>
              </div>

              <div class="field">
                <label for={`label-${props.account.id}`}>Label</label>
                <input
                  id={`label-${props.account.id}`}
                  name="label"
                  value={props.account.label}
                  autocomplete="off"
                />
              </div>
            </div>

            <div class="field-row">
              <div class="field">
                <label for={`handle-${props.account.id}`}>Handle</label>
                <input
                  id={`handle-${props.account.id}`}
                  name="handle"
                  value={props.account.handle}
                  autocomplete="off"
                />
              </div>

              <div class="field">
                <label for={`authStatePath-${props.account.id}`}>
                  Auth state path
                </label>
                <input
                  id={`authStatePath-${props.account.id}`}
                  name="authStatePath"
                  value={props.account.authStatePath}
                  autocomplete="off"
                />
              </div>
            </div>

            <div class="field">
              <label for={`notes-${props.account.id}`}>Notes</label>
              <textarea id={`notes-${props.account.id}`} name="notes">
                {props.account.notes}
              </textarea>
            </div>

            <label class="toggle-row" for={`isEnabled-${props.account.id}`}>
              <input
                id={`isEnabled-${props.account.id}`}
                name="isEnabled"
                type="checkbox"
                checked={props.account.isEnabled}
              />
              Available for new broadcasts
            </label>

            <div class="button-row">
              <button class="button" type="submit">
                Save changes
              </button>
            </div>
          </form>

          <div class="button-row">
            <form action={runLinkedAccountReadinessCheck} method="post">
              <input type="hidden" name="accountId" value={props.account.id} />
              <button class="button-subtle" type="submit">
                Run readiness check
              </button>
            </form>

            <form action={toggleLinkedAccount} method="post">
              <input type="hidden" name="accountId" value={props.account.id} />
              <input
                type="hidden"
                name="isEnabled"
                value={props.account.isEnabled ? "false" : "true"}
              />
              <button class="button-subtle" type="submit">
                {props.account.isEnabled ? "Disable account" : "Enable account"}
              </button>
            </form>

            <form action={removeLinkedAccount} method="post">
              <input type="hidden" name="accountId" value={props.account.id} />
              <button class="button-danger" type="submit">
                Archive account
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </article>
  );
}
