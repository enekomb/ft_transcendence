import { html, show } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";
import { DIFFICULTIES } from "../pong/rules.ts";

export function showDifficulties(container: HTMLElement): void {
  show(
    container,
    html`
      <div class="page">
        <h1>${translate(TEXTS.games.machine.title)}</h1>
        <p>${translate(TEXTS.difficulty.choose)}</p>
        <ul class="card-grid">
          ${DIFFICULTIES.map(
            (difficulty) => html`
              <li>
                <a class="card" href="${ROUTES.machineMatch}?difficulty=${difficulty}">
                  <strong>${translate(TEXTS.difficulty[difficulty])}</strong>
                  <span>${translate(TEXTS.difficulty[`${difficulty}Description`])}</span>
                </a>
              </li>
            `,
          )}
        </ul>
      </div>
    `,
  );
}
