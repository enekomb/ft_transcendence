import { type Markup, html } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import {
  GAME_PAGES,
  HOME_PAGE,
  INSTRUCTIONS_PAGE,
  type Page,
  STATISTICS_PAGE,
  TOURNAMENT_PAGE,
} from "../pages.ts";
import { getRoute } from "../router.ts";

function drawFile({ route, file, title }: Page): Markup {
  return html`
    <li>
      <a href="${route}" title="${translate(title)}" ${route === getRoute() ? html`aria-current="page"` : ""}>
        ${translate(file)}
      </a>
    </li>
  `;
}

/** The pages, shown as the files of a project. */
export function drawFileExplorer(isFolderOpen: boolean): Markup {
  return html`
    <h2>${translate(TEXTS.workbench.explorer)}</h2>
    <ul>
      ${[INSTRUCTIONS_PAGE, HOME_PAGE, STATISTICS_PAGE].map(drawFile)}
      <li>
        <details ${isFolderOpen ? "open" : ""}>
          <summary>${translate(TEXTS.workbench.playFolder)}</summary>
          <ul>
            ${GAME_PAGES.map(drawFile)}
          </ul>
        </details>
      </li>
      ${drawFile(TOURNAMENT_PAGE)}
    </ul>
  `;
}
