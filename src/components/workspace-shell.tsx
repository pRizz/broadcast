import type { ParentProps } from "solid-js";

export function WorkspaceShell(props: ParentProps) {
  return (
    <div class="app-shell">
      <div class="app-shell__backdrop" aria-hidden="true" />
      <header class="app-header">
        <div>
          <p class="eyebrow">Local control surface</p>
          <h1>Broadcast</h1>
          <p class="lede">
            One operator workspace for linked social accounts, queue-safe
            posting, and durable delivery history.
          </p>
        </div>
        <div class="app-header__meta">
          <span>SolidStart</span>
          <span>SQLite</span>
          <span>Browser automation-first</span>
        </div>
      </header>

      <main class="app-main">{props.children}</main>

      <footer class="app-footer">
        <span>Private operator UI. Platform auth artifacts stay local.</span>
        <a
          href="https://openlinks.us/"
          rel="noreferrer"
          target="_blank"
          class="app-footer__link"
        >
          OpenLinks identity
        </a>
      </footer>
    </div>
  );
}
