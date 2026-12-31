import { html, show } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { GAME_PAGES, STATISTICS_PAGE, TOURNAMENT_PAGE } from "../pages.ts";

export function showHome(container: HTMLElement): void {
  show(
    container,
    html`
      <div class="page">
        <h1>${translate(TEXTS.home.title)}</h1>
        <p>${translate(TEXTS.home.introduction)}</p>
        <ul class="card-grid">
          ${[...GAME_PAGES, TOURNAMENT_PAGE, STATISTICS_PAGE].map(
            ({ route, title, description }) => html`
              <li>
                <a class="card" href="${route}">
                  <strong>${translate(title)}</strong>
                  <span>${description && translate(description)}</span>
                </a>
              </li>
            `,
          )}
        </ul>
      </div>
    `,
  );
}
