import { createSignal } from "solid-js";
import type { AppMetadata } from "~/lib/app-metadata";

export function ProvenancePanel(props: { metadata: AppMetadata }) {
  const [copyState, setCopyState] = createSignal("Copy summary");

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(props.metadata.summary);
      setCopyState("Copied");
      setTimeout(() => setCopyState("Copy summary"), 1600);
    } catch {
      setCopyState("Clipboard unavailable");
      setTimeout(() => setCopyState("Copy summary"), 1800);
    }
  }

  return (
    <section class="panel section-card provenance">
      <div>
        <p class="eyebrow">Build provenance</p>
        <h2>App metadata</h2>
        <p class="section-copy">
          Broadcast exposes version, commit, and build state directly in the
          operator UI so local/private deployments are easy to identify.
        </p>
      </div>

      <dl class="provenance__grid">
        <div class="provenance__item">
          <dt>Version</dt>
          <dd>{props.metadata.version}</dd>
        </div>
        <div class="provenance__item">
          <dt>Commit</dt>
          <dd>{props.metadata.commit}</dd>
        </div>
        <div class="provenance__item">
          <dt>Build time</dt>
          <dd>{props.metadata.buildTime}</dd>
        </div>
      </dl>

      <div class="button-row">
        <button class="button-subtle" type="button" onClick={copySummary}>
          {copyState()}
        </button>
      </div>
    </section>
  );
}
