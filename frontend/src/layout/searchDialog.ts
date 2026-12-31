import { type Markup, find, html, show } from "../html.ts";
import { LANGUAGES, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import {
  GAME_PAGES,
  HOME_PAGE,
  INSTRUCTIONS_PAGE,
  type Page,
  STATISTICS_PAGE,
  TOURNAMENT_PAGE,
} from "../pages.ts";
import { navigate } from "../router.ts";

const PAGES = [HOME_PAGE, ...GAME_PAGES, TOURNAMENT_PAGE, STATISTICS_PAGE, INSTRUCTIONS_PAGE];

/** Without accents or capital letters, so that "maquina" finds "Máquina". */
function simplify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Finds pages by their name in any of the languages. */
function searchPages(query: string): Page[] {
  return PAGES.filter(({ title, file }) =>
    LANGUAGES.some(({ code }) => simplify(`${title[code]} ${file[code]}`).includes(simplify(query))),
  );
}

function drawResults(pages: Page[]): Markup {
  if (pages.length === 0) return html`<li>${translate(TEXTS.workbench.noResults)}</li>`;
  return html`${pages.map(
    ({ route, title, file }) => html`
      <li>
        <a href="${route}">${translate(title)} <small>${translate(file)}</small></a>
      </li>
    `,
  )}`;
}

export function openSearchDialog(dialog: HTMLDialogElement): void {
  const label = translate(TEXTS.workbench.search);
  show(
    dialog,
    html`
      <form method="dialog" role="search">
        <input
          type="search"
          class="text-input"
          aria-label="${label}"
          placeholder="${translate(TEXTS.workbench.searchExample)}"
        />
        <button class="secondary-button">${translate(TEXTS.app.close)}</button>
      </form>
      <ul></ul>
    `,
  );
  const input = find<HTMLInputElement>(dialog, "input");
  const results = find(dialog, "ul");
  const search = () => show(results, drawResults(searchPages(input.value)));

  input.oninput = search;
  input.onkeydown = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const firstResult = results.querySelector("a");
    if (!firstResult) return;
    dialog.close();
    navigate(firstResult.getAttribute("href")!);
  };
  results.onclick = ({ target }) => (target as Element).closest("a") && dialog.close();
  dialog.onclick = ({ target }) => target === dialog && dialog.close(); // Click outside the box.
  search();
  dialog.showModal();
}
