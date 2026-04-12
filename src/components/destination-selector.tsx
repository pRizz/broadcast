import { For, Show } from "solid-js";
import type {
  DraftDestinationOption,
  PostDraftDestinationView,
} from "~/lib/posts/types";

export function DestinationSelector(props: {
  inputName: string;
  destinationOptions: DraftDestinationOption[];
  selectedDestinationIds: number[];
  unavailableDestinations?: PostDraftDestinationView[];
}) {
  return (
    <fieldset class="fieldset stack">
      <legend class="fieldset__legend">Destinations</legend>
      <div class="destination-grid">
        <For each={props.destinationOptions}>
          {(option) => {
            const isSelected = props.selectedDestinationIds.includes(
              option.linkedAccountId,
            );

            return (
              <label class="destination-option" data-selected={isSelected}>
                <input
                  type="checkbox"
                  name={props.inputName}
                  value={option.linkedAccountId}
                  checked={isSelected}
                />
                <span class="destination-option__content">
                  <span class="destination-option__title">{option.label}</span>
                  <span class="destination-option__meta">
                    {option.platform} · {option.handle}
                  </span>
                </span>
              </label>
            );
          }}
        </For>
      </div>

      <Show when={props.destinationOptions.length === 0}>
        <p class="helper-copy">
          No enabled linked accounts are available yet. Create or re-enable an
          account before saving a draft.
        </p>
      </Show>

      <Show when={(props.unavailableDestinations?.length ?? 0) > 0}>
        <div class="stack">
          <p class="helper-copy">
            Previously selected destinations are no longer eligible for new
            drafts. Save changes with enabled destinations only.
          </p>
          <div class="draft-card__destination-list">
            <For each={props.unavailableDestinations}>
              {(destination) => (
                <span class="badge" data-tone="error">
                  {destination.label} · unavailable
                </span>
              )}
            </For>
          </div>
        </div>
      </Show>
    </fieldset>
  );
}
