import { html, show } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";

export function showNotFound(container: HTMLElement): void {
  show(
    container,
    html`
      <div class="page">
        <h1>${translate(TEXTS.notFound.title)}</h1>
        <p><a class="primary-button" href="${ROUTES.home}">${translate(TEXTS.notFound.goHome)}</a></p>
      </div>
    `,
  );
}
