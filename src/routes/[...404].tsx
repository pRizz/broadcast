import { WorkspaceShell } from "~/components/workspace-shell";

export default function NotFound() {
  return (
    <WorkspaceShell>
      <section class="panel section-card">
        <p class="eyebrow">404</p>
        <h2>That route does not exist.</h2>
        <p class="section-copy">
          The local Broadcast workspace only exposes the routes that have been
          built so far.
        </p>
        <a class="button-subtle" href="/">
          Return to linked accounts
        </a>
      </section>
    </WorkspaceShell>
  );
}
