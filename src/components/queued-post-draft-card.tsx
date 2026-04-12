import { format } from "date-fns";
import { updateQueueDestinationStatus } from "~/lib/posts/api";
import type {
  QueueDestinationView,
  QueuedPostDraftView,
} from "~/lib/posts/types";

function formatTimestamp(timestamp: string): string {
  return format(new Date(timestamp), "MMM d, yyyy 'at' h:mm a");
}

function readinessTone(readiness: QueueDestinationView["readiness"]) {
  if (readiness === "due") {
    return "ready";
  }

  if (readiness === "canceled") {
    return "error";
  }

  return "muted";
}

export function QueuedPostDraftCard(props: { draft: QueuedPostDraftView }) {
  return (
    <article class="draft-card draft-card--queued">
      <div class="draft-card__header">
        <div class="draft-card__heading">
          <div class="draft-card__meta">
            <span class="badge" data-tone="muted">
              queued
            </span>
            <span class="badge" data-tone="muted">
              {props.draft.queuedDestinations.length} queued destinations
            </span>
          </div>
          <h3 class="draft-card__title">{props.draft.title}</h3>
        </div>
      </div>

      <p class="draft-card__body-preview">{props.draft.body}</p>

      <div class="queued-destination-list">
        {props.draft.queuedDestinations.map((destination) => (
          <section class="queued-destination-card">
            <div class="draft-card__meta">
              <span
                class="badge"
                data-tone={readinessTone(destination.readiness)}
              >
                {destination.readiness}
              </span>
              <span class="badge" data-tone="muted">
                {destination.platform}
              </span>
            </div>

            <div class="stack">
              <strong>{destination.label}</strong>
              <span class="helper-copy">{destination.handle}</span>
              <span class="helper-copy">
                Scheduled for {formatTimestamp(destination.scheduledFor)}
              </span>
            </div>

            <div class="button-row">
              {destination.status === "pending" && (
                <form action={updateQueueDestinationStatus} method="post">
                  <input
                    type="hidden"
                    name="queueDestinationId"
                    value={destination.queueDestinationId}
                  />
                  <button
                    class="button-subtle"
                    type="submit"
                    name="nextStatus"
                    value="paused"
                  >
                    Pause
                  </button>
                </form>
              )}

              {destination.status === "paused" && (
                <form action={updateQueueDestinationStatus} method="post">
                  <input
                    type="hidden"
                    name="queueDestinationId"
                    value={destination.queueDestinationId}
                  />
                  <button
                    class="button-subtle"
                    type="submit"
                    name="nextStatus"
                    value="pending"
                  >
                    Resume
                  </button>
                </form>
              )}

              {destination.status !== "canceled" && (
                <form action={updateQueueDestinationStatus} method="post">
                  <input
                    type="hidden"
                    name="queueDestinationId"
                    value={destination.queueDestinationId}
                  />
                  <button
                    class="button-danger"
                    type="submit"
                    name="nextStatus"
                    value="canceled"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
