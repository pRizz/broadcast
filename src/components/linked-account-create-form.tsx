import { createLinkedAccount } from "~/lib/accounts/api";
import { linkedAccountPlatforms } from "~/lib/accounts/forms";

export function LinkedAccountCreateForm(props: { authRoot: string }) {
  return (
    <section class="panel panel--strong section-card stack">
      <div>
        <p class="eyebrow">Phase 1</p>
        <h2>New linked account</h2>
        <p class="section-copy">
          Store one account per destination with a relative auth state path
          under <code>{props.authRoot}</code>.
        </p>
      </div>

      <form class="form-grid" action={createLinkedAccount} method="post">
        <div class="field-row">
          <div class="field">
            <label for="platform">Platform</label>
            <select id="platform" name="platform">
              {linkedAccountPlatforms.map((platform) => (
                <option value={platform}>{platform}</option>
              ))}
            </select>
          </div>

          <div class="field">
            <label for="label">Label</label>
            <input
              id="label"
              name="label"
              placeholder="Primary X account"
              autocomplete="off"
            />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label for="handle">Handle / identifier</label>
            <input
              id="handle"
              name="handle"
              placeholder="@openlinks"
              autocomplete="off"
            />
          </div>

          <div class="field">
            <label for="authStatePath">Auth state path</label>
            <input
              id="authStatePath"
              name="authStatePath"
              placeholder="playwright/auth/x-primary.json"
              autocomplete="off"
            />
          </div>
        </div>

        <div class="field">
          <label for="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            placeholder="Cookie refresh cadence, platform quirks, or operator reminders."
          />
        </div>

        <label class="toggle-row" for="isEnabled">
          <input id="isEnabled" name="isEnabled" type="checkbox" checked />
          Ready to include in new broadcasts
        </label>

        <div class="button-row">
          <button class="button" type="submit">
            Save linked account
          </button>
        </div>
      </form>
    </section>
  );
}
