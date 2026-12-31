import { html, show } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";

export function showInstructions(container: HTMLElement): void {
  const { title, summary, howToStart, steps, footer } = TEXTS.instructions;
  show(
    container,
    html`
      <article class="page instructions">
        <h1>${translate(title)}</h1>
        <p>${translate(summary)}</p>
        <h2>${translate(howToStart)}</h2>
        <ol>
          ${steps.map((step) => html`<li>${translate(step)}</li>`)}
        </ol>
        <p><a class="primary-button" href="${ROUTES.home}">${translate(TEXTS.home.title)}</a></p>
        <footer>${translate(footer)}</footer>
      </article>
    `,
  );
}
