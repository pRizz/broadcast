import { format } from "date-fns";
import {
  archivePostDraft,
  deletePostDraft,
  queuePostDraft,
  updatePostDraft,
} from "~/lib/posts/api";
import { DestinationSelector } from "~/components/destination-selector";
import type {
  DraftDestinationOption,
  PostDraftDestinationView,
  PostDraftView,
} from "~/lib/posts/types";

function formatTimestamp(maybeTimestamp: string | null): string {
  if (!maybeTimestamp) {
    return "Unavailable";
  }

  return format(new Date(maybeTimestamp), "MMM d, yyyy 'at' h:mm a");
}

function destinationTone(destination: PostDraftDestinationView) {
  if (destination.isArchived || !destination.isEnabled) {
    return "error";
  }

  return "muted";
}

export function PostDraftCard(props: {
  draft: PostDraftView;
  destinationOptions: DraftDestinationOption[];
  mode: "active" | "archived";
}) {
  const isActive = () => props.mode === "active";
  const selectedDestinationIds = () =>
    props.draft.destinations.map((destination) => destination.linkedAccountId);
  const unavailableDestinations = () =>
    props.draft.destinations.filter(
      (destination) => destination.isArchived || !destination.isEnabled,
    );

  return (
    <article class="draft-card">
      <div class="draft-card__header">
        <div class="draft-card__heading">
          <div class="draft-card__meta">
            <span class="badge" data-tone="muted">
              {props.draft.status}
            </span>
            <span class="badge" data-tone="muted">
              {props.draft.destinations.length} destinations
            </span>
          </div>
          <h3 class="draft-card__title">{props.draft.title}</h3>
        </div>
      </div>

      <p class="draft-card__body-preview">{props.draft.body}</p>

      <div class="draft-card__destination-list">
        {props.draft.destinations.map((destination) => (
          <span class="badge" data-tone={destinationTone(destination)}>
            {destination.label} · {destination.platform}
          </span>
        ))}
      </div>

      <dl class="meta-list">
        <div>
          <dt>Updated</dt>
          <dd>{formatTimestamp(props.draft.updatedAt)}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatTimestamp(props.draft.createdAt)}</dd>
        </div>
        {!isActive() && (
          <div>
            <dt>Archived</dt>
            <dd>{formatTimestamp(props.draft.archivedAt)}</dd>
          </div>
        )}
      </dl>

      {isActive() ? (
        <div class="draft-card__body stack">
          <form class="form-grid" action={updatePostDraft} method="post">
            <input type="hidden" name="draftId" value={props.draft.id} />

            <div class="field">
              <label for={`draft-title-${props.draft.id}`}>
                Internal title
              </label>
              <input
                id={`draft-title-${props.draft.id}`}
                name="title"
                value={props.draft.title}
                autocomplete="off"
              />
            </div>

            <div class="field">
              <label for={`draft-body-${props.draft.id}`}>Draft body</label>
              <textarea id={`draft-body-${props.draft.id}`} name="body">
                {props.draft.body}
              </textarea>
            </div>

            <DestinationSelector
              inputName="destinationAccountId"
              destinationOptions={props.destinationOptions}
              selectedDestinationIds={selectedDestinationIds()}
              unavailableDestinations={unavailableDestinations()}
            />

            <div class="button-row">
              <button class="button" type="submit">
                Save draft
              </button>
            </div>
          </form>

          <div class="button-row">
            <form action={archivePostDraft} method="post">
              <input type="hidden" name="draftId" value={props.draft.id} />
              <button class="button-subtle" type="submit">
                Archive draft
              </button>
            </form>

            <form action={deletePostDraft} method="post">
              <input type="hidden" name="draftId" value={props.draft.id} />
              <button class="button-danger" type="submit">
                Delete draft
              </button>
            </form>
          </div>

          <form class="form-grid" action={queuePostDraft} method="post">
            <input type="hidden" name="draftId" value={props.draft.id} />

            <div class="field">
              <label for={`schedule-${props.draft.id}`}>
                Schedule for later
              </label>
              <input
                id={`schedule-${props.draft.id}`}
                name="scheduledFor"
                type="datetime-local"
              />
            </div>

            <div class="button-row">
              <button
                class="button-subtle"
                type="submit"
                name="intent"
                value="now"
              >
                Queue now
              </button>
              <button
                class="button"
                type="submit"
                name="intent"
                value="schedule"
              >
                Schedule draft
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div class="button-row">
          <form action={deletePostDraft} method="post">
            <input type="hidden" name="draftId" value={props.draft.id} />
            <button class="button-danger" type="submit">
              Delete permanently
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
