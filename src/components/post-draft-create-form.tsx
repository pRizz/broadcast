import { createPostDraft } from "~/lib/posts/api";
import { DestinationSelector } from "~/components/destination-selector";
import type { DraftDestinationOption } from "~/lib/posts/types";

export function PostDraftCreateForm(props: {
  destinationOptions: DraftDestinationOption[];
}) {
  return (
    <section class="panel panel--strong section-card stack">
      <div>
        <p class="eyebrow">Phase 2</p>
        <h2>New draft</h2>
        <p class="section-copy">
          Compose one text post, choose enabled destinations, and leave queueing
          for the next phase.
        </p>
      </div>

      <form class="form-grid" action={createPostDraft} method="post">
        <div class="field">
          <label for="draft-title">Internal title</label>
          <input
            id="draft-title"
            name="title"
            placeholder="Launch note for core followers"
            autocomplete="off"
          />
        </div>

        <div class="field">
          <label for="draft-body">Draft body</label>
          <textarea
            id="draft-body"
            name="body"
            placeholder="Share the message once here before queueing exists."
          />
        </div>

        <DestinationSelector
          inputName="destinationAccountId"
          destinationOptions={props.destinationOptions}
          selectedDestinationIds={[]}
        />

        <div class="button-row">
          <button class="button" type="submit">
            Save draft
          </button>
        </div>
      </form>
    </section>
  );
}
